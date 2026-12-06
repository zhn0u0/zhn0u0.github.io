import './Learn.css'
import { DOC_LIST } from './learnDocs'

/* 个人文档列表页：数据在 learnDocs.js（含 id / title / level / desc），
   点击条目进 #/learn/{id} 详情页。所有问题不分分类，单个列表平铺展示。 */

function Learn() {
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
      <main className="learn-main">
        <ol className="doc-list" aria-label="大屏全栈问题列表">
          {DOC_LIST.map((doc) => (
            <li key={doc.id}>
              <a className="doc-item" href={'#/learn/' + doc.id}>
                <div className="doc-body">
                  <h3 className="doc-title">
                    {doc.title}
                    <span className={'doc-level level-' + doc.level}>{doc.level}</span>
                  </h3>
                  <p className="doc-desc">{doc.desc}</p>
                </div>
              </a>
            </li>
          ))}
        </ol>
      </main>
    </section>
  )
}

export default Learn