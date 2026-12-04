import './Learn.css'
import { DOC_GROUPS, DOC_DETAILS } from './learnDocs'

/* 学习文档详情页：路由 #/learn/{id}。
   内容来自 learnDocs.js 的写死对照表（润色自 learn/ 目录对应笔记）；
   列表按时间倒序排列，所以数组上一项是「更新」、下一项是「更早」。 */
const FLAT_DOCS = DOC_GROUPS.flatMap((group) =>
  group.docs.map((doc) => ({ ...doc, month: group.month, label: group.label }))
)

function DetailSection({ index, section }) {
  const paras = Array.isArray(section.p) ? section.p : section.p ? [section.p] : []
  return (
    <section className="detail-section">
      <h2>
        <span className="detail-no">{String(index + 1).padStart(2, '0')}</span>
        {section.h}
      </h2>
      {paras.map((text, i) => (
        <p key={i} className="detail-p">{text}</p>
      ))}
      {section.list && (
        <ul className="detail-list">
          {section.list.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
      {section.code && (
        <pre className="detail-code"><code>{section.code}</code></pre>
      )}
    </section>
  )
}

function LearnDetail({ id }) {
  const index = FLAT_DOCS.findIndex((doc) => doc.id === id)
  const doc = index >= 0 ? FLAT_DOCS[index] : null
  const detail = doc ? DOC_DETAILS[id] : null
  const newer = index > 0 ? FLAT_DOCS[index - 1] : null
  const older = index >= 0 && index < FLAT_DOCS.length - 1 ? FLAT_DOCS[index + 1] : null

  return (
    <section className="learn">
      <header className="nav">
        <a href="#/" className="logo"><i className="logo-mark" /><b>小</b><span>虫</span></a>
        <ul className="nav-links">
          <li><a href="#/">首页</a></li>
          <li><a href="#/learn" aria-current="page">学习文档</a></li>
          <li><a href="#">联系我</a></li>
        </ul>
      </header>
      <main className="learn-main doc-detail">
        <a className="detail-back" href="#/learn">← 返回全部文档</a>
        {!doc ? (
          <div className="detail-notfound">
            <h1 className="detail-title">没有这一篇</h1>
            <p className="detail-p">地址 #{id} 不在对照表里，<a href="#/learn">回列表看看</a>。</p>
          </div>
        ) : (
          <>
            <p className="detail-meta">
              {doc.month} · {doc.date} · {doc.label} · <span className={'doc-level level-' + doc.level}>{doc.level}</span>
            </p>
            <h1 className="detail-title">{doc.title}</h1>
            <p className="detail-file">源笔记 {doc.file} · 要点润色整理</p>
            {detail && <p className="detail-intro">{detail.intro}</p>}
            <div className="detail-body">
              {(detail ? detail.sections : []).map((section, i) => (
                <DetailSection key={i} index={i} section={section} />
              ))}
            </div>
            <nav className="detail-pn" aria-label="相邻文档">
              {newer ? (
                <a href={'#/learn/' + newer.id}>
                  <span>更新 · {newer.date}</span>
                  <b>{newer.title}</b>
                </a>
              ) : (
                <span className="pn-empty" />
              )}
              {older ? (
                <a className="pn-right" href={'#/learn/' + older.id}>
                  <span>更早 · {older.date}</span>
                  <b>{older.title}</b>
                </a>
              ) : (
                <span className="pn-empty" />
              )}
            </nav>
          </>
        )}
      </main>
    </section>
  )
}

export default LearnDetail