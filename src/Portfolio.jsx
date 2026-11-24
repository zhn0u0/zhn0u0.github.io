import './Portfolio.css'

/* 作品集：空的列表页，沿用首页黑底白字的极简视觉 */
function Portfolio() {
  return (
    <section className="portfolio">
      <header className="nav">
        <a href="#/" className="logo"><i className="logo-mark" /><b>小</b><span>虫</span></a>
        <ul className="nav-links">
          <li><a href="#/">首页</a></li>
          <li><a href="#/portfolio" aria-current="page">作品集</a></li>
          <li><a href="#">联系我</a></li>
        </ul>
      </header>
      <main className="portfolio-main">
        <p className="portfolio-meta">个人学习与实践</p>
        <h1 className="portfolio-title">作品集</h1>
        <p className="portfolio-lead">把学到的东西，慢慢做成看得见的作品。</p>
        <ul className="work-list" aria-label="作品列表" />
        <div className="work-empty">
          <span className="work-empty-dot" aria-hidden="true" />
          <p className="work-empty-title">列表还是空的</p>
          <p className="work-empty-sub">作品正在路上，学习从未停止。</p>
        </div>
      </main>
      <footer className="page-footer"><span>个人学习记录</span></footer>
    </section>
  )
}

export default Portfolio