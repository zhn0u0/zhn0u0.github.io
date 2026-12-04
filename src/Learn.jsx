import './Learn.css'
import { DOC_GROUPS } from './learnDocs'

/* 学习文档列表页：数据在 learnDocs.js（含 id / file），点击条目进 #/learn/{id} 详情页。 */

const TOTAL_DOCS = DOC_GROUPS.reduce((sum, group) => sum + group.docs.length, 0)

/* 学习文档列表页：与首页 Hero 一致的黑底白字极简视觉 */
function Learn() {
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
      <main className="learn-main">
        <h1 className="learn-title">学习文档</h1>
        <p className="learn-lead">
          从 Java 语法到 Spring Boot，{TOTAL_DOCS} 篇笔记由简入难；时间倒着读，就是我从全栈之路往回走的脚印。
        </p>
        <ol className="doc-list" aria-label="学习文档列表">
          {DOC_GROUPS.map((group) => (
            <li key={group.month} className="doc-group">
              <h2 className="doc-group-title">
                {group.month}
                <span>{group.label}</span>
              </h2>
              <ul>
                {group.docs.map((doc) => (
                  <li key={doc.id}>
                    <a className="doc-item" href={'#/learn/' + doc.id}>
                      <span className="doc-date">{doc.date}</span>
                      <div className="doc-body">
                        <h3 className="doc-title">
                          {doc.title}
                          <span className={'doc-level level-' + doc.level}>{doc.level}</span>
                        </h3>
                        <p className="doc-desc">{doc.desc}</p>
                      </div>
                      <span className="doc-file">{doc.file}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </main>
    </section>
  )
}

export default Learn