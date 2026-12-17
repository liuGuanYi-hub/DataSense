import type { DataSenseResponse } from '../types'

export const DEMO_DATABASES = ['retail_bi_demo', 'saas_metrics_demo']
export const DEMO_DEFAULT_DB = 'retail_bi_demo'

export async function queryDemoBi(message: string, database?: string): Promise<DataSenseResponse> {
  await new Promise(resolve => window.setTimeout(resolve, 360))
  const db = database || DEMO_DEFAULT_DB
  const q = message.trim()

  if (/有哪些表|表结构|schema|tables/i.test(q)) {
    const rawData =
      db === 'saas_metrics_demo'
        ? [
            { table_name: 'subscriptions', rows_count: 18420, comment: 'SaaS 订阅明细表', updated_at: '2026-12-17' },
            { table_name: 'daily_active_orgs', rows_count: 4210, comment: '企业租户日活指标', updated_at: '2026-12-17' },
            { table_name: 'invoices', rows_count: 32910, comment: '月度账单流水表', updated_at: '2026-12-17' },
            { table_name: 'support_tickets', rows_count: 6850, comment: '客户工单 SLA 表', updated_at: '2026-12-16' },
          ]
        : [
            { table_name: 'orders', rows_count: 48520, comment: '零售核心订单表', updated_at: '2026-12-17' },
            { table_name: 'order_items', rows_count: 112430, comment: '订单商品明细表', updated_at: '2026-12-17' },
            { table_name: 'products', rows_count: 1280, comment: 'SKU 商品档案表', updated_at: '2026-12-16' },
            { table_name: 'customers', rows_count: 19640, comment: '会员与复购分层表', updated_at: '2026-12-17' },
          ]
    return {
      text: `当前演示库 **${db}** 共检索到 **${rawData.length}** 张核心业务表，已通过 ` + '`SqlValidator`' + ' 只读校验。你可以直接针对表名继续提问销售额、月度趋势或 Top 商品排行。',
      sql: `SELECT table_name, table_rows AS rows_count, table_comment AS comment, DATE(update_time) AS updated_at\nFROM information_schema.tables\nWHERE table_schema = '${db}'\nORDER BY table_rows DESC;`,
      rawData,
      chartType: 'table',
    }
  }

  if (/趋势|按月|走势|月度|trend/i.test(q)) {
    return {
      text: `已按自然月聚合 **${db}** 近 6 个月核心收入走势：7 月至 12 月整体呈现稳步上行趋势，11 月大促与 12 月年终补货分别录得 **¥428,900** 与 **¥485,834**，环比增长 **+13.3%**。`,
      sql: `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month_label,\n       ROUND(SUM(total_amount), 2) AS gmv_amount\nFROM orders\nWHERE status = 'PAID'\n  AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)\nGROUP BY month_label\nORDER BY month_label ASC;`,
      rawData: [
        { month: '2026-07', amount: 312400 },
        { month: '2026-08', amount: 348200 },
        { month: '2026-09', amount: 335900 },
        { month: '2026-10', amount: 394600 },
        { month: '2026-11', amount: 428900 },
        { month: '2026-12', amount: 485834 },
      ],
      chartType: 'line',
    }
  }

  if (/最高|排名|占比|top|产品|商品/i.test(q)) {
    return {
      text: `在 **${db}** 中销量表现最突出的是 **「智能净水滤芯 Pro」**（占总销量 **34.2%**），其次为 **「低噪桌面空气循环扇」**（26.8%）与 **「便携恒温随行杯」**（19.5%）。`,
      sql: `SELECT p.product_name,\n       SUM(oi.quantity) AS total_sold\nFROM order_items oi\nJOIN products p ON p.id = oi.product_id\nGROUP BY p.id, p.product_name\nORDER BY total_sold DESC\nLIMIT 5;`,
      rawData: [
        { product_name: '智能净水滤芯 Pro', total_sold: 4820 },
        { product_name: '低噪桌面空气循环扇', total_sold: 3780 },
        { product_name: '便携恒温随行杯', total_sold: 2745 },
        { product_name: 'Type-C 氮化镓桌面充', total_sold: 1620 },
        { product_name: '无线降噪学习耳机', total_sold: 1135 },
      ],
      chartType: 'pie',
    }
  }

  return {
    text: `针对问题「**${q}**」（演示库：**${db}**），近 30 天已支付订单总额为 **¥485,834**（共 2,342 笔有效订单，客单价 ¥207.44，较上个周期提升 **+12.8%**）。各渠道金额拆解如下：`,
    sql: `SELECT channel_name,\n       ROUND(SUM(total_amount), 2) AS order_total\nFROM orders\nWHERE status = 'PAID'\n  AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)\nGROUP BY channel_name\nORDER BY order_total DESC;`,
    rawData: [
      { channel: '自有小程序', order_total: 198420 },
      { channel: 'Web 官方商城', order_total: 142310 },
      { channel: '企业批量采购', order_total: 94604 },
      { channel: '线下快闪核销', order_total: 50500 },
    ],
    chartType: 'bar',
  }
}
