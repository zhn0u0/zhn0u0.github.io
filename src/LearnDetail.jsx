import './Learn.css'
import { DOC_LIST, DOC_DETAILS } from './learnDocs'

/* 问题详情页：路由 #/learn/{id}。
   内容来自 learnDocs.js 的写死对照表；
   列表按固定顺序平铺，数组上一项是「上一篇」、下一项是「下一篇」。 */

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
  const index = DOC_LIST.findIndex((doc) => doc.id === id)
  const doc = index >= 0 ? DOC_LIST[index] : null
  const detail = doc ? DOC_DETAILS[id] : null
  const prev = index > 0 ? DOC_LIST[index - 1] : null
  const next = index >= 0 && index < DOC_LIST.length - 1 ? DOC_LIST[index + 1] : null

  return (
    <section className="learn">
      <header className="nav">
        <a href="#/" className="logo"><i className="logo-mark" /><b>小</b><span>虫</span></a>
        <ul className="nav-links">
          <li><a href="#/">首页</a></li>
          <li><a href="#/learn" aria-current="page">个人文档</a></li>
          <li><a href="#">联系我</a></li>
        </ul>
      </header>
      <main className="learn-main doc-detail">
        <a className="detail-back" href="#/learn">← 返回问题列表</a>
        {!doc ? (
          <div className="detail-notfound">
            <h1 className="detail-title">没有这一篇</h1>
            <p className="detail-p">地址 #{id} 不在对照表里，<a href="#/learn">回列表看看</a>。</p>
          </div>
        ) : (
          <>
            <p className="detail-meta">
              <span className={'doc-level level-' + doc.level}>{doc.level}</span>
            </p>
            <h1 className="detail-title">{doc.title}</h1>
            {detail && <p className="detail-intro">{detail.intro}</p>}
            <div className="detail-body">
              {(detail ? detail.sections : []).map((section, i) => (
                <DetailSection key={i} index={i} section={section} />
              ))}
            </div>
            <nav className="detail-pn" aria-label="相邻问题">
              {prev ? (
                <a href={'#/learn/' + prev.id}>
                  <span>上一篇</span>
                  <b>{prev.title}</b>
                </a>
              ) : (
                <span className="pn-empty" />
              )}
              {next ? (
                <a className="pn-right" href={'#/learn/' + next.id}>
                  <span>下一篇</span>
                  <b>{next.title}</b>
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