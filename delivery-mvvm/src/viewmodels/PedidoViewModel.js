import BaseViewModel from './BaseViewModel.js';
import Pedido from '../models/Pedido.js';
import { Storage } from '../utils/storage.js';

const ORDERS_KEY = 'fomeja_orders';
export const DELIVERY_DEMO_DURATION_MS = 15_000;
export const PICKUP_DEMO_DURATION_MS = 12_000;
const TICK_INTERVAL_MS = 100;

/**
 * Transforma o tempo contínuo da simulação em marcos discretos do pedido.
 *
 * Os mesmos limites alimentam statusIndex e a posição da barra no stepper.
 * Assim, um marcador só é considerado alcançado quando a linha chega ao
 * centro dele. O progresso visual é mapeado entre os quatro marcos (0, 1/3,
 * 2/3 e 1), respeitando a duração própria de cada etapa.
 */
export function getOrderTrackingState(progress, modalidade = 'entrega', persistedStatusIndex = 0) {
  const thresholds = modalidade === 'retirada' ? [0.25, 0.70, 1] : [0.22, 0.62, 1];
  const boundaries = [0, ...thresholds];
  const rawProgress = Math.min(1, Math.max(0, Number(progress) || 0));

  // Mantém o histórico de pedidos antigos sem deixar um status salvo aparecer
  // à frente da linha. Um status já persistido estabelece o mínimo visual.
  const savedIndex = Math.min(3, Math.max(0, Number(persistedStatusIndex) || 0));
  const progressFloor = savedIndex > 0 ? (thresholds[savedIndex - 1] ?? 0) : 0;
  const effectiveProgress = Math.max(rawProgress, progressFloor);

  const statusIndex = thresholds.filter((threshold) => effectiveProgress >= threshold).length;
  let timelineProgress = 1;

  if (effectiveProgress < 1) {
    const segmentIndex = boundaries.findIndex((boundary, index) => (
      index < boundaries.length - 1 && effectiveProgress <= boundaries[index + 1]
    ));
    const safeSegment = Math.max(0, segmentIndex);
    const segmentStart = boundaries[safeSegment];
    const segmentEnd = boundaries[safeSegment + 1];
    const segmentProgress = (effectiveProgress - segmentStart) / (segmentEnd - segmentStart);
    timelineProgress = (safeSegment + segmentProgress) / (boundaries.length - 1);
  }

  return {
    progress: effectiveProgress,
    statusIndex,
    timelineProgress,
    timelinePercentual: Number((timelineProgress * 100).toFixed(3))
  };
}

function isComplete(order) {
  return Number(order.statusIndex || 0) >= 3;
}

function withSimulationData(order, now = Date.now()) {
  if (isComplete(order)) return order;
  const duration = order.simulacaoDuracaoMs || (order.modalidade === 'retirada' ? PICKUP_DEMO_DURATION_MS : DELIVERY_DEMO_DURATION_MS);
  return {
    ...order,
    simulacaoInicioEm: order.simulacaoInicioEm || new Date(now).toISOString(),
    simulacaoDuracaoMs: duration,
    simulacaoMinutosTotal: order.simulacaoMinutosTotal || (order.modalidade === 'retirada' ? 20 : 35)
  };
}

export default class PedidoViewModel extends BaseViewModel {
  constructor(carrinhoViewModel, authViewModel, options = {}) {
    const now = Date.now();
    const savedOrders = Storage.get(ORDERS_KEY, []).map((order) => withSimulationData(order, now));
    Storage.set(ORDERS_KEY, savedOrders);
    super({ pedidos: savedOrders, pedidoAtual: null, modalidade: 'entrega', endereco: null, erro: '', agora: now, filtroPeriodo: 'todos', filtroStatus: 'todos' });
    this.carrinhoViewModel = carrinhoViewModel;
    this.authViewModel = authViewModel;
    this.deliveryDurationMs = options.deliveryDurationMs || DELIVERY_DEMO_DURATION_MS;
    this.pickupDurationMs = options.pickupDurationMs || PICKUP_DEMO_DURATION_MS;
    this.intervalId = null;

    // O relógio da demonstração funciona mesmo quando o usuário está em outra tela.
    if (typeof window !== 'undefined' && this.state.pedidos.some((order) => !isComplete(order))) {
      this.intervalId = window.setInterval(() => this.atualizarSimulacoes(), TICK_INTERVAL_MS);
    }
  }

  definirFiltroPeriodo(periodo) {
    const permitidos = new Set(['7', '14', '30', '90', 'todos']);
    if (!permitidos.has(String(periodo))) return;
    this.setState({ filtroPeriodo: String(periodo) });
  }

  definirFiltroStatus(status) {
    const permitidos = new Set(['todos', 'em-andamento', 'concluidos']);
    if (!permitidos.has(status)) return;
    this.setState({ filtroStatus: status });
  }

  limparFiltros() {
    this.setState({ filtroPeriodo: 'todos', filtroStatus: 'todos' });
  }

  obterPedidosDoUsuario(userId, options = {}) {
    const periodo = options.periodo ?? this.state.filtroPeriodo;
    const status = options.status ?? this.state.filtroStatus;
    const agora = Number(options.agora) || this.state.agora || Date.now();
    const dias = periodo === 'todos' ? null : Number(periodo);
    const limite = dias ? agora - dias * 24 * 60 * 60 * 1000 : null;

    return this.state.pedidos
      .filter((pedido) => pedido.cliente?.id === userId)
      .filter((pedido) => {
        if (!limite) return true;
        const data = Date.parse(pedido.criadoEm || pedido.simulacaoInicioEm || '');
        return Number.isFinite(data) && data >= limite;
      })
      .filter((pedido) => {
        if (status === 'em-andamento') return !isComplete(pedido);
        if (status === 'concluidos') return isComplete(pedido);
        return true;
      })
      .sort((a, b) => {
        const dateA = Date.parse(a.criadoEm || a.simulacaoInicioEm || '');
        const dateB = Date.parse(b.criadoEm || b.simulacaoInicioEm || '');
        return (Number.isFinite(dateB) ? dateB : 0) - (Number.isFinite(dateA) ? dateA : 0);
      });
  }

  obterResumoPedidosDoUsuario(userId) {
    const pedidos = this.state.pedidos.filter((pedido) => pedido.cliente?.id === userId);
    return {
      todos: pedidos.length,
      emAndamento: pedidos.filter((pedido) => !isComplete(pedido)).length,
      concluidos: pedidos.filter(isComplete).length
    };
  }

  definirModalidade(modalidade) {
    this.setState({ modalidade, erro: '' });
  }

  definirEndereco(endereco) {
    this.setState({ endereco, erro: '' });
  }

  criarPedido({ pagamento, nomeCartao = '', finalCartao = '' }) {
    const user = this.authViewModel.state.currentUser;
    const resumo = this.carrinhoViewModel.obterResumo(this.state.modalidade);
    if (!user) return { ok: false, erro: 'Entre na sua conta para continuar.' };
    if (!resumo.itens.length) return { ok: false, erro: 'Seu carrinho está vazio.' };
    if (this.state.modalidade === 'entrega' && !this.state.endereco?.rua) {
      return { ok: false, erro: 'Informe o endereço de entrega.' };
    }

    const now = Date.now();
    const duration = this.state.modalidade === 'entrega' ? this.deliveryDurationMs : this.pickupDurationMs;
    const estimatedMinutes = this.state.modalidade === 'entrega' ? 35 : 20;
    const cliente = { id: user.id, nome: user.nome, email: user.email, telefone: user.telefone || '' };
    const pedido = new Pedido({
      id: `FJ${now.toString().slice(-8)}`,
      cliente,
      itens: resumo.itens,
      modalidade: this.state.modalidade,
      endereco: this.state.modalidade === 'entrega' ? this.state.endereco : null,
      pagamento: {
        metodo: pagamento,
        status: 'Aprovado (simulação)',
        nomeCartao,
        finalCartao: pagamento === 'cartao' ? finalCartao : null
      },
      subtotal: resumo.subtotal,
      desconto: resumo.desconto,
      taxaEntrega: resumo.taxaEntrega,
      total: resumo.total,
      statusIndex: 0,
      previsaoMinutos: this.state.modalidade === 'entrega' ? '35–50 min' : '20–30 min',
      simulacaoInicioEm: new Date(now).toISOString(),
      simulacaoDuracaoMs: duration,
      simulacaoMinutosTotal: estimatedMinutes
    });

    const pedidos = [pedido.toJSON(), ...this.state.pedidos];
    Storage.set(ORDERS_KEY, pedidos);
    this.carrinhoViewModel.limpar();
    this.setState({
      pedidos, pedidoAtual: pedido.toJSON(), erro: '', agora: now,
      // O próximo checkout começa do endereço padrão do perfil, não do endereço temporário do pedido anterior.
      endereco: null, modalidade: 'entrega'
    });
    this.ensureTimer();
    return { ok: true, pedido: pedido.toJSON() };
  }

  ensureTimer() {
    if (this.intervalId || typeof window === 'undefined') return;
    this.intervalId = window.setInterval(() => this.atualizarSimulacoes(), TICK_INTERVAL_MS);
  }

  atualizarSimulacoes(now = Date.now()) {
    let stageChanged = false;
    let hasActive = false;
    const pedidos = this.state.pedidos.map((raw) => {
      if (isComplete(raw)) return raw;
      hasActive = true;
      const start = Date.parse(raw.simulacaoInicioEm || raw.criadoEm || now);
      const duration = Math.max(1, Number(raw.simulacaoDuracaoMs) || DELIVERY_DEMO_DURATION_MS);
      const elapsedProgress = Math.min(1, Math.max(0, (now - start) / duration));
      const tracking = getOrderTrackingState(elapsedProgress, raw.modalidade, raw.statusIndex);
      // O status e a barra visual derivam dos mesmos limites e do mesmo progresso.
      const nextIndex = tracking.statusIndex;
      if (nextIndex === Number(raw.statusIndex || 0)) return raw;
      stageChanged = true;
      return {
        ...raw,
        statusIndex: nextIndex,
        concluidoEm: nextIndex === 3 ? new Date(now).toISOString() : raw.concluidoEm || null
      };
    });

    if (stageChanged) Storage.set(ORDERS_KEY, pedidos);
    if (hasActive) this.setState({ pedidos, agora: now });
    else if (this.intervalId && typeof window !== 'undefined') {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    return pedidos;
  }

  obterProgresso(raw, now = this.state.agora || Date.now()) {
    const duration = Math.max(1, Number(raw.simulacaoDuracaoMs) || DELIVERY_DEMO_DURATION_MS);
    const start = Date.parse(raw.simulacaoInicioEm || raw.criadoEm || now);
    const elapsedProgress = isComplete(raw) ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
    const tracking = getOrderTrackingState(elapsedProgress, raw.modalidade, raw.statusIndex);
    const progress = tracking.progress;
    const totalMinutes = Number(raw.simulacaoMinutosTotal) || (raw.modalidade === 'retirada' ? 20 : 35);
    const remainingMinutes = isComplete(raw) ? 0 : Math.max(0, Math.ceil(totalMinutes * (1 - progress)));
    const routeStart = raw.modalidade === 'retirada' ? 0.70 : 0.62;
    const routeProgress = raw.modalidade !== 'entrega'
      ? 0
      : Math.min(1, Math.max(0, (progress - routeStart) / (1 - routeStart)));
    return {
      progresso: progress,
      // Todos os indicadores visuais usam a mesma escala alinhada aos marcos.
      progressoPercentual: tracking.timelinePercentual,
      progressoTemporalPercentual: Math.round(progress * 100),
      timelinePercentual: tracking.timelinePercentual,
      statusIndex: tracking.statusIndex,
      minutosRestantes: remainingMinutes,
      routeProgress,
      concluido: tracking.statusIndex >= 3
    };
  }

  obterPedido(id) {
    return this.state.pedidos.find((pedido) => pedido.id === id) ?? null;
  }

  limparErro() {
    this.setState({ erro: '' });
  }

  destruir() {
    if (this.intervalId && typeof window !== 'undefined') window.clearInterval(this.intervalId);
    this.intervalId = null;
  }
}
