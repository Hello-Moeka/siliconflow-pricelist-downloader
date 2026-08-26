// ==UserScript==
// @name         SiliconFlow 价格表下载器
// @namespace    https://github.com/Hello-Moeka
// @version      1.0
// @description  一键下载硅基流动完整价格表为 CSV（支持对话/图像/音频/视频/Embedding 模型）
// @author       Hello-Moeka
// @supportURL   https://github.com/Hello-Moeka/siliconflow-pricelist-downloader/issues
// @homepageURL  https://github.com/Hello-Moeka/siliconflow-pricelist-downloader
// @match        https://www.siliconflow.cn/pricing
// @icon         https://www.google.com/s2/favicons?sz=64&domain=siliconflow.cn
// @grant        none
// @license      AGPL-3.0
// ==/UserScript==

(function () {
  'use strict'

  function parseRow(row) {
    const rowId = row.id || ''
    const typeMatch = rowId.match(/^pricing-row-(\w+)-/)
    const type = typeMatch ? typeMatch[1] : 'unknown'

    const section = row.closest('section')
    const category = section
      ? (section.querySelector('h2')?.textContent?.trim() || '')
      : ''

    const providerEl = row.closest('[id^="pricing-provider-"]')
    const provider = providerEl
      ? (providerEl.querySelector('.font-semibold')?.textContent?.trim() || '')
      : ''

    const link = row.querySelector('a[title]')
    const modelName = link
      ? link.getAttribute('title').trim()
      : (row.querySelector('.font-semibold')?.textContent?.trim() || '')

    const allChildren = row.querySelectorAll(':scope > div')
    const prices = []
    for (let i = 1; i < allChildren.length; i++) {
      const div = allChildren[i]
      const span = div.querySelector('span.inline-flex')
      if (span) {
        prices.push(span.textContent.trim())
      } else {
        prices.push('-')
      }
    }

    if (type === 'text') {
      return {
        类别: category,
        模型类型: type,
        厂商: provider,
        模型名称: modelName,
        输入价格: prices[0] || '-',
        输出价格: prices[1] || '-',
        缓存价格: prices[2] || '-',
      }
    }
    return {
      类别: category,
      模型类型: type,
      厂商: provider,
      模型名称: modelName,
      输入价格: '-',
      输出价格: prices[0] || '-',
      缓存价格: '-',
    }
  }

  function collectAll() {
    const rows = document.querySelectorAll('[id^="pricing-row-"]')
    return Array.from(rows).map(parseRow)
  }

  function downloadCSV(data) {
    if (!data.length) {
      alert('未找到价格数据，请确认页面已完全加载')
      return
    }

    const BOM = '\uFEFF'
    const headers = Object.keys(data[0])
    const lines = [headers.join(',')]

    for (const item of data) {
      const vals = headers.map((h) => {
        const v = String(item[h] ?? '')
        return `"${v.replace(/"/g, '""')}"`
      })
      lines.push(vals.join(','))
    }

    const csv = BOM + lines.join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `siliconflow_pricing_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  function addButton() {
    const btn = document.createElement('button')
    btn.textContent = '⬇ 下载完整价格表'
    Object.assign(btn.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: '99999',
      padding: '10px 18px',
      background: '#6E29F6',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(110,41,246,0.3)',
      transition: 'transform 0.2s, opacity 0.2s',
      opacity: '0.95',
    })
    btn.onmouseenter = () => { btn.style.transform = 'scale(1.05)'; btn.style.opacity = '1' }
    btn.onmouseleave = () => { btn.style.transform = 'scale(1)'; btn.style.opacity = '0.95' }
    btn.onclick = () => {
      const data = collectAll()
      downloadCSV(data)
      const orig = btn.textContent
      btn.textContent = '✅ 已下载'
      setTimeout(() => { btn.textContent = orig }, 2000)
    }
    document.body.appendChild(btn)
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addButton)
  } else {
    addButton()
  }
})()