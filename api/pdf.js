import express from 'express';
import puppeteer from 'puppeteer';

import { createApiError, loadPlan } from './_shared.js';
import { buildPdfViewModel } from '../src/utils/pdfViewModel.js';

const router = express.Router();

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const CATEGORY_LABELS = {
  flight: '机票',
  hotel: '酒店',
  car: '用车',
  ticket: '门票',
  insurance: '保险',
  service: '服务费',
  custom: '其他',
};

const ACTIVITY_TYPE_LABELS = {
  flight: '机票',
  hotel: '酒店',
  car: '用车',
  attraction: '景点',
  guide: '导游',
  custom: '自定义',
};

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function formatDayDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}/${m}/${day}（${WEEKDAY_LABELS[d.getDay()]}）`;
}

function renderTextSection(title, text = '') {
  const str = Array.isArray(text) ? text.filter(Boolean).join('\n') : String(text ?? '');
  if (!str.trim()) {
    return '';
  }

  const lines = str.split('\n').filter((l) => l.trim());
  return `
    <div class="pricing-group avoid-break">
      <div class="pricing-group-header">
        <span class="pricing-group-category">${escapeHtml(title)}</span>
      </div>
      <div class="pricing-fee-body">
        <ul class="pricing-fee-list">
          ${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;
}

function renderHtmlSection(title, html = '') {
  const str = String(html ?? '').trim();
  if (!str) return '';
  return `
    <div class="pricing-group avoid-break">
      <div class="pricing-group-header">
        <span class="pricing-group-category">${escapeHtml(title)}</span>
      </div>
      <div class="pricing-fee-body">
        <div class="rich-text">${str}</div>
      </div>
    </div>
  `;
}

function renderFeatureSection(features = []) {
  const items = features.filter((item) => String(item ?? '').trim());
  if (!items.length) {
    return '';
  }

  return `
    <section class="feature-section avoid-break">
      <h2 class="feature-title">方案特色</h2>
      <ul class="feature-list">
        ${items
          .map(
            (item) => `
          <li class="feature-item">
            <span class="feature-item-marker" aria-hidden="true">·</span>
            <span class="feature-item-text">${escapeHtml(item)}</span>
          </li>`,
          )
          .join('')}
      </ul>
    </section>
  `;
}

function renderImageGrid(images = []) {
  if (!images.length) return '';
  const n = images.length;
  const layoutClass =
    n === 1 ? 'img-layout-1'
    : n === 2 ? 'img-layout-2'
    : n === 3 ? 'img-layout-3'
    : n === 4 ? 'img-layout-4'
    : 'img-layout-n';
  const imgTags = images
    .map((src) => `<img src="/${escapeHtml(src)}" class="activity-img" />`)
    .join('');
  return `<div class="activity-images ${layoutClass}">${imgTags}</div>`;
}

function getActivityMainTitle(activity) {
  if (activity.title) return activity.title;
  if (activity.type === 'flight') {
    return `${activity.airline || ''} ${activity.flightNo || ''}`.trim() || '机票';
  }
  if (activity.type === 'car') return activity.vehicleType || '用车';
  if (activity.type === 'hotel') return activity.name || '酒店';
  if (activity.type === 'attraction') {
    return [activity.name, activity.visitType].filter(Boolean).join(' ') || '景点';
  }
  return activity.name || '自定义活动';
}

function renderActivityField(label, content) {
  if (!content) return '';
  return `
    <div class="activity-field">
      <span class="field-label">${escapeHtml(label)}</span>
      <span class="field-content">${content}</span>
    </div>`;
}

function renderActivities(activities = []) {
  if (!activities.length) return '';
  const items = activities
    .map((activity, index) => {
      const isLast = index === activities.length - 1;
      const typeLabel = ACTIVITY_TYPE_LABELS[activity.type] ?? activity.type;
      const title = getActivityMainTitle(activity);
      const desc = String(activity.description ?? '').trim();
      const note = String(activity.note ?? '').trim();
      const tips = Array.isArray(activity.tips) ? activity.tips.filter(Boolean) : [];

      const noteHtml = note
        ? note
            .split('\n')
            .filter((l) => l.trim())
            .map((l) => escapeHtml(l))
            .join('<br>')
        : '';
      const tipsHtml = tips.length
        ? tips.map((t) => escapeHtml(String(t))).join('<br>')
        : '';

      return `
        <div class="activity-item avoid-break">
          <div class="activity-header">
            <span class="activity-type-badge">${escapeHtml(typeLabel)}</span>
            ${title ? `<span class="activity-title-text">${escapeHtml(title)}</span>` : ''}
          </div>
          ${renderActivityField('说明', escapeHtml(desc))}
          ${renderActivityField('备注', noteHtml)}
          ${renderActivityField('提示', tipsHtml)}
          ${renderImageGrid(activity.images)}
        </div>
        ${!isLast ? '<div class="activity-divider"></div>' : ''}`;
    })
    .join('');
  return `<div class="day-body">${items}</div>`;
}

function renderFeeBlocks(inclusions, exclusions) {
  const toLines = (text) => {
    const str = Array.isArray(text) ? text.filter(Boolean).join('\n') : String(text ?? '');
    return str.split('\n').filter((l) => l.trim());
  };
  const inclLines = toLines(inclusions);
  const exclLines = toLines(exclusions);
  if (!inclLines.length && !exclLines.length) return '';

  const renderSection = (label, lines) =>
    lines.length
      ? `<div class="pricing-fee-subsection">
           <div class="pricing-fee-sublabel">${escapeHtml(label)}</div>
           <ul class="pricing-fee-list">${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
         </div>`
      : '';

  return `
    <div class="pricing-group avoid-break">
      <div class="pricing-group-header">
        <span class="pricing-group-category">费用说明</span>
      </div>
      <div class="pricing-fee-body">
        ${renderSection('费用包含', inclLines)}
        ${renderSection('费用不含', exclLines)}
      </div>
    </div>`;
}

function renderFeeBlock(title, text = '') {
  const str = Array.isArray(text) ? text.filter(Boolean).join('\n') : String(text ?? '');
  if (!str.trim()) return '';
  const lines = str.split('\n').filter((l) => l.trim());
  return `
    <div class="pricing-group avoid-break">
      <div class="pricing-group-header">
        <span class="pricing-group-category">${escapeHtml(title)}</span>
      </div>
      <div class="pricing-fee-body">
        <ul class="pricing-fee-list">
          ${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
        </ul>
      </div>
    </div>`;
}

function renderPricingGroups(groups, summary, totalSellPrice, totalTravelers, feeInclusions, feeExclusions) {
  const entries = Object.entries(groups);
  if (!entries.length) return '';

  const perPersonPrice = totalTravelers > 0 ? totalSellPrice / totalTravelers : 0;

  const groupsHtml = entries
    .map(([category, items]) => {
      const categoryTotal = summary.categorySummary[category]?.totalSellPrice ?? 0;
      const categoryLabel = CATEGORY_LABELS[category] ?? category;

      const itemsHtml = items
        .map((item, index) => {
          const isLast = index === items.length - 1;
          const itemTotal = (Number(item.sellPrice) || 0) * (Number(item.quantity) || 0);
          const descLines = String(item.description ?? '')
            .split('\n')
            .filter((l) => l.trim());

          return `
          <div class="pricing-item${isLast ? '' : ' pricing-item--sep'}">
            <div class="pricing-item-body">
              <div class="pricing-item-left">
                <div class="pricing-item-name">${escapeHtml(item.name)}</div>
                ${descLines.length ? `<div class="pricing-item-desc">${descLines.map((l) => escapeHtml(l)).join('<br>')}</div>` : ''}
                ${item.refundPolicy ? `<div class="pricing-item-field"><span class="pricing-field-label">退改说明：</span>${escapeHtml(item.refundPolicy)}</div>` : ''}
                ${item.feeNotes ? `<div class="pricing-item-field"><span class="pricing-field-label">费用说明：</span>${escapeHtml(item.feeNotes)}</div>` : ''}
              </div>
              <div class="pricing-vdivider"></div>
              <div class="pricing-item-right">
                <div class="pricing-formula">¥${Number(item.sellPrice || 0).toFixed(2)} × ${escapeHtml(String(item.quantity))}${escapeHtml(item.unit || '')}</div>
                <div class="pricing-formula-total">= ¥${itemTotal.toFixed(2)}</div>
              </div>
            </div>
          </div>`;
        })
        .join('');

      return `
        <div class="pricing-group avoid-break">
          <div class="pricing-group-header">
            <span class="pricing-group-category">${escapeHtml(categoryLabel)}</span>
            <span class="pricing-group-total">${escapeHtml(categoryLabel)}总价：¥${categoryTotal.toFixed(2)}</span>
          </div>
          ${itemsHtml}
        </div>`;
    })
    .join('');

  return `
    <h2 class="section-heading">报价明细</h2>
    <div class="pricing-section">
      <div class="pricing-totals-row">
        <span class="pricing-totals-item">方案总价：<strong class="pricing-price">¥${totalSellPrice.toFixed(2)}</strong></span>
        ${totalTravelers > 0 ? `<span class="pricing-totals-item">人均总价：<strong class="pricing-price">¥${perPersonPrice.toFixed(2)}</strong></span>` : ''}
      </div>
      ${groupsHtml}
      ${renderFeeBlocks(feeInclusions, feeExclusions)}
    </div>`;
}

function renderPreviewHtml(viewModel) {
  return `<!doctype html>
  <html lang="zh-CN">
    <head>
      <meta charset="UTF-8" />
      <title>${escapeHtml(viewModel.title)}</title>
      <style>
        :root {
          --ink-primary: #1f1f1f;
          --ink-secondary: #666666;
          --line-card: #e5e7eb;
          --accent-price: #d3872d;
          --accent-title: #111111;
        }

        body {
          font-family: Arial, "Microsoft YaHei", sans-serif;
          color: var(--ink-primary);
          margin: 0;
          background: #ffffff;
        }

        .page {
          padding: 14mm 10mm;
        }

        .document-header {
          margin-bottom: 20px;
        }

        .document-meta {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 16px;
          font-size: 12px;
          color: var(--ink-secondary);
          line-height: 1.7;
        }

        .document-meta__left,
        .document-meta__right {
          display: flex;
          flex-wrap: wrap;
          gap: 0 12px;
        }

        .document-meta__right {
          justify-content: flex-end;
          text-align: right;
          max-width: 48%;
        }

        .document-title-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin-bottom: 12px;
        }

        .document-title-label {
          font-size: 15px;
          font-weight: 700;
          white-space: nowrap;
        }

        .document-title {
          margin: 0;
          font-size: 28px;
          line-height: 1.3;
          font-weight: 700;
          color: var(--accent-title);
        }

        .basic-info-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 18px;
          margin-bottom: 12px;
          font-size: 13px;
          line-height: 1.8;
        }

        .summary-item {
          white-space: nowrap;
        }

        .summary-label {
          color: var(--ink-secondary);
          margin-right: 4px;
        }

        .price-row {
          font-size: 15px;
          line-height: 1.6;
        }

        .price-row .summary-label {
          color: var(--ink-primary);
        }

        .price {
          color: var(--accent-price);
          font-size: 18px;
          font-weight: 700;
        }

        .feature-section {
          margin-bottom: 20px;
        }

        .feature-title {
          margin: 0 0 14px;
          font-size: 24px;
          line-height: 1.3;
          color: var(--accent-title);
          page-break-after: avoid;
        }

        .section h2 {
          margin: 0 0 12px;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.4;
          color: var(--accent-title);
          page-break-after: avoid;
        }

        .section-heading {
          margin: 28px 0 12px;
          font-size: 24px;
          font-weight: 700;
          color: var(--accent-title);
          page-break-after: avoid;
        }

        .feature-list {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .feature-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 4px;
          font-size: 13px;
          line-height: 1.75;
        }

        .feature-item:last-child {
          margin-bottom: 0;
        }

        .feature-item-marker {
          display: inline-block;
          width: 12px;
          color: #444444;
          font-weight: 700;
          text-align: center;
          flex-shrink: 0;
        }

        .feature-item-text {
          flex: 1;
        }

        .section,
        .day-card,
        .pricing-card {
          border: 1px solid var(--line-card);
          border-radius: 12px;
          background: #fff;
        }

        .section {
          padding: 16px;
          margin-bottom: 16px;
        }

        .day-card {
          padding: 0;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .day-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f5f5f5;
          padding: 12px 16px;
          gap: 12px;
          border-bottom: 1px solid var(--line-card);
        }

        .day-header-left {
          display: flex;
          align-items: baseline;
          gap: 10px;
          flex: 1;
          min-width: 0;
        }

        .day-num {
          font-size: 16px;
          font-weight: 700;
          white-space: nowrap;
          color: var(--accent-title);
        }

        .day-title-text {
          font-size: 14px;
          font-weight: 600;
          color: var(--accent-title);
        }

        .day-header-date {
          font-size: 13px;
          color: var(--ink-secondary);
          white-space: nowrap;
        }

        .day-body {
          padding: 0 16px 8px;
        }

        .day-note-label {
          display: inline-block;
          font-size: 12px;
          font-weight: 600;
          color: var(--ink-secondary);
          margin-bottom: 4px;
        }

        .day-note {
          font-size: 13px;
          color: var(--ink-secondary);
          margin: 0 0 10px;
          line-height: 1.7;
        }

        .day-note-divider {
          border: none;
          border-top: 1px solid var(--border);
          margin: 0;
        }

        .activity-item {
          padding: 12px 0;
        }

        .activity-header {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 6px;
        }

        .activity-type-badge {
          font-size: 13px;
          font-weight: 700;
          color: #4f46e5;
          white-space: nowrap;
        }

        .activity-title-text {
          font-size: 13px;
          font-weight: 600;
        }

        .activity-field {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 13px;
          line-height: 1.7;
          margin-bottom: 4px;
        }

        .field-label {
          color: var(--ink-secondary);
          white-space: nowrap;
          flex-shrink: 0;
        }

        .field-content {
          flex: 1;
        }

        .activity-divider {
          border: none;
          border-top: 1px solid var(--line-card);
          margin: 0;
        }

        .pricing-card {
          padding: 12px;
          margin-top: 12px;
        }

        /* ---- 报价明细新布局 ---- */
        .pricing-section {
          border: none;
          border-radius: 0;
          background: transparent;
          padding: 0;
        }

        .pricing-totals-row {
          display: flex;
          gap: 24px;
          margin-bottom: 16px;
          font-size: 14px;
          line-height: 1.6;
        }

        .pricing-totals-item {
          display: inline-flex;
          align-items: baseline;
          gap: 4px;
        }

        .pricing-price {
          color: var(--accent-price);
          font-size: 17px;
          font-weight: 700;
        }

        .pricing-group {
          border: 1px solid var(--line-card);
          border-radius: 8px;
          overflow: hidden;
          margin-bottom: 12px;
        }

        .pricing-group:last-child {
          margin-bottom: 0;
        }

        .pricing-group-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f5f5f5;
          padding: 10px 14px;
          border-bottom: 1px solid var(--line-card);
        }

        .pricing-group-category {
          font-size: 15px;
          font-weight: 700;
          color: var(--accent-title);
        }

        .pricing-group-total {
          font-size: 14px;
          font-weight: 600;
          color: var(--accent-price);
        }

        .pricing-item {
          padding: 12px 14px;
        }

        .pricing-item--sep {
          border-bottom: 1px solid var(--line-card);
        }

        .pricing-item-body {
          display: flex;
          align-items: stretch;
          gap: 0;
        }

        .pricing-item-left {
          flex: 1;
          padding-right: 14px;
          min-width: 0;
        }

        .pricing-vdivider {
          width: 1px;
          background: var(--line-card);
          flex-shrink: 0;
          align-self: stretch;
        }

        .pricing-item-right {
          width: 180px;
          flex-shrink: 0;
          padding-left: 14px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-end;
        }

        .pricing-item-name {
          font-size: 13px;
          font-weight: 600;
          line-height: 1.6;
          margin-bottom: 4px;
          color: var(--accent-title);
        }

        .pricing-item-desc {
          font-size: 12px;
          color: var(--ink-secondary);
          line-height: 1.7;
          margin-bottom: 4px;
        }

        .pricing-item-field {
          font-size: 12px;
          color: var(--ink-secondary);
          line-height: 1.7;
          margin-top: 2px;
        }

        .pricing-field-label {
          color: var(--ink-primary);
        }

        .pricing-formula {
          font-size: 13px;
          color: var(--ink-secondary);
          text-align: right;
          line-height: 1.6;
        }

        .pricing-formula-total {
          font-size: 14px;
          font-weight: 700;
          color: var(--accent-price);
          text-align: right;
          margin-top: 2px;
        }

        .pricing-fee-body {
          padding: 10px 14px;
        }

        .pricing-fee-subsection {
          margin-bottom: 8px;
        }

        .pricing-fee-subsection:last-child {
          margin-bottom: 0;
        }

        .pricing-fee-sublabel {
          font-size: 12px;
          font-weight: 600;
          color: var(--ink-secondary);
          margin-bottom: 2px;
        }

        .pricing-fee-list {
          margin: 0;
          padding-left: 18px;
          font-size: 13px;
          line-height: 1.8;
          color: var(--ink-primary);
        }

        .bullet-list {
          padding-left: 18px;
          line-height: 1.7;
        }

        .rich-text {
          line-height: 1.7;
          font-size: 13px;
        }

        .rich-text p {
          margin: 0 0 6px;
        }

        .rich-text ul,
        .rich-text ol {
          padding-left: 18px;
          margin: 0 0 6px;
        }

        .rich-text li {
          margin-bottom: 2px;
        }

        .rich-text strong {
          font-weight: 700;
        }

        .rich-text em {
          font-style: italic;
        }

        p {
          line-height: 1.6;
          margin: 6px 0;
        }

        .avoid-break { break-inside: avoid; page-break-inside: avoid; }
        .activity-images { margin-top: 10px; width: 100%; }
        .activity-img { object-fit: cover; max-height: 300px; border-radius: 6px; display: block; }

        /* 1张：居中大图 */
        .img-layout-1 .activity-img { width: 100%; }

        /* 2张：左右等分 */
        .img-layout-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        .img-layout-2 .activity-img { width: 100%; }

        /* 3张：顶部满宽 + 底部两列 */
        .img-layout-3 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        .img-layout-3 .activity-img:first-child { grid-column: 1 / -1; }
        .img-layout-3 .activity-img { width: 100%; }

        /* 4张：2×2 网格 */
        .img-layout-4 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        .img-layout-4 .activity-img { width: 100%; }

        /* 5张+：3列自动换行 */
        .img-layout-n { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
        .img-layout-n .activity-img { width: 100%; }

        .export-btn {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 100;
          padding: 8px 18px;
          background: #d3872d;
          color: #fff;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-family: Arial, "Microsoft YaHei", sans-serif;
          cursor: pointer;
          text-decoration: none;
          display: inline-block;
          line-height: 1.5;
        }

        .export-btn:hover {
          background: #b8721f;
        }

        @media screen {
          .page { padding-top: 64px; }
        }

        @media print {
          .export-btn { display: none; }
          .page { padding: 0; }
          .document-header,
          .feature-section,
          .section,
          .day-card,
          .pricing-card,
          .activity-item { break-inside: avoid; page-break-inside: avoid; }
          h2, h3 { page-break-after: avoid; }
        }
      </style>
    </head>
    <body>
      <a class="export-btn" href="/api/pdf/export/${escapeHtml(viewModel.id)}">导出 PDF</a>
      <main class="page">
        <section class="document-header avoid-break">
          <div class="document-meta">
            <div class="document-meta__left">
              <span>需求单号：${escapeHtml(viewModel.id)}</span>
              <span>更新时间：${escapeHtml(viewModel.updatedAt)}</span>
            </div>
            <div class="document-meta__right">
              ${viewModel.travelAgency ? `<span>该方案由${escapeHtml(viewModel.travelAgency)}委派定制师为您提供</span>` : ''}
            </div>
          </div>
          <div class="document-title-row">
            <span class="document-title-label">致贵宾：</span>
            <h1 class="document-title">${escapeHtml(viewModel.title)}</h1>
          </div>
          <div class="basic-info-summary">
            <div class="summary-item"><span class="summary-label">往返日期：</span><span>${escapeHtml(viewModel.dateRange)}</span></div>
            <div class="summary-item"><span class="summary-label">出发城市：</span><span>${escapeHtml(viewModel.departure)}</span></div>
            <div class="summary-item"><span class="summary-label">出游人数：</span><span>${escapeHtml(viewModel.travelerSummary)}</span></div>
          </div>
          <div class="price-row">
            <span class="summary-label">方案总价：</span>
            <span class="price">¥${Number(viewModel.totalSellPrice || 0).toFixed(2)}</span>
          </div>
        </section>
        ${renderFeatureSection(viewModel.features)}
        ${viewModel.days.length ? '<h2 class="section-heading">行程安排</h2>' : ''}
        ${viewModel.days
          .map(
            (day) => `
          <section class="day-card">
            <div class="day-header">
              <div class="day-header-left">
                <span class="day-num">DAY${escapeHtml(String(day.dayNumber))}</span>
                ${day.title ? `<span class="day-title-text">${escapeHtml(day.title)}</span>` : ''}
              </div>
              <span class="day-header-date">${escapeHtml(formatDayDate(day.date))}</span>
            </div>
            ${renderActivities(day.activities)}
            ${day.note ? `<div class="day-note-block" style="padding: 0 16px 12px;"><span class="day-note-label">当日备注</span><p class="day-note">${escapeHtml(day.note)}</p><hr class="day-note-divider"></div>` : ''}
          </section>
        `,
          )
          .join('')}
        ${renderPricingGroups(viewModel.pricingGroups, viewModel.pricingSummary, viewModel.totalSellPrice, viewModel.totalTravelers, viewModel.feeInclusions, viewModel.feeExclusions)}
        ${(viewModel.bookingNotes || viewModel.travelGuidelines?.length || viewModel.insuranceNotes?.length || viewModel.extraNotes?.length) ? '<h2 class="section-heading">说明与须知</h2>' : ''}
        ${renderTextSection('预订须知', viewModel.bookingNotes)}
        ${renderTextSection('出行指南与法规', viewModel.travelGuidelines)}
        ${renderTextSection('保险说明', viewModel.insuranceNotes)}
        ${renderTextSection('其他补充说明', viewModel.extraNotes)}
      </main>
    </body>
  </html>`;
}

router.get('/preview/:planId', async (req, res, next) => {
  try {
    const plan = await loadPlan(req.params.planId);
    const viewModel = buildPdfViewModel(plan);
    res.send(renderPreviewHtml(viewModel));
  } catch (error) {
    next(error.message === 'PLAN_NOT_FOUND' ? createApiError(404, '方案不存在') : error);
  }
});

router.get('/api/pdf/export/:planId', async (req, res, next) => {
  let browser;
  try {
    const plan = await loadPlan(req.params.planId);
    browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:3000/preview/${plan.id}`, {
      waitUntil: 'networkidle0',
    });

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '16mm',
        right: '12mm',
        bottom: '16mm',
        left: '12mm',
      },
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(plan.title || plan.id)}.pdf"`,
    );
    res.send(pdf);
  } catch (error) {
    next(
      error.message === 'PLAN_NOT_FOUND'
        ? createApiError(404, '方案不存在')
        : createApiError(500, `PDF 导出失败: ${error.message}`),
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
});

export default router;
