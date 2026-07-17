import Guestbook from "./Guestbook";
import TeamFitTest from "./TeamFitTest";

const focusAreas = [
  {
    index: "01",
    title: "몰입형 경험 콘텐츠",
    eyebrow: "IMMERSIVE EXPERIENCE",
    description:
      "사람이 무엇을 보고, 어디로 움직이며, 언제 반응하는지까지 이어지는 경험의 흐름에 관심이 있습니다.",
  },
  {
    index: "02",
    title: "게이미피케이션",
    eyebrow: "GAMIFICATION",
    description:
      "단순한 보상보다 선택과 피드백이 행동을 어떻게 바꾸는지 관찰하고, 자연스러운 참여의 계기를 설계합니다.",
  },
];

const workStyle = [
  {
    index: "01",
    title: "먼저, 펼쳐놓기",
    label: "SHARE",
    description:
      "다양한 예시를 함께 보고 각자의 아이디어를 꺼냅니다. 처음부터 하나의 답을 정하지 않습니다.",
  },
  {
    index: "02",
    title: "좋은 부분, 조합하기",
    label: "SYNTHESIZE",
    description:
      "아이디어마다 살아 있는 장점을 찾아 서로 연결하고, 더 나은 하나의 방향으로 구체화합니다.",
  },
  {
    index: "03",
    title: "현실처럼, 검증하기",
    label: "SIMULATE",
    description:
      "사람의 동선과 현장에서 생길 변수를 미리 돌려보며 놓친 지점을 찾고 끝까지 보완합니다.",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        본문으로 바로가기
      </a>

      <header className="site-header" aria-label="주요 탐색">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Eui Jin 소개 첫 화면으로">
            <span className="brand-mark" aria-hidden="true">
              E/J
            </span>
            <span className="brand-name">Eui Jin</span>
          </a>

          <nav className="primary-nav" aria-label="페이지 섹션">
            <a href="#about">About</a>
            <a href="#now">Now</a>
            <a href="#style">Style</a>
            <a href="#team-test">Team Test</a>
            <a href="#guestbook">Guestbook</a>
          </nav>

          <a
            className="header-contact"
            href="https://github.com/euiJin0"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="hero-meta mono-label">
              <span className="status-dot" aria-hidden="true" />
              BASED IN KOREA
            </div>
            <h1 id="hero-title">
              <span className="hero-name">Eui Jin</span>
              <span className="hero-statement">
                열정과 꼼꼼함으로
                <br />
                <em>최적의 아이디어</em>를 만듭니다.
              </span>
            </h1>
            <p className="hero-intro">
              여러 생각의 좋은 부분을 모으고,
              <br />
              실제 상황을 시뮬레이션하며
              더 단단한 하나의 아이디어로 완성하는 사람입니다.
            </p>
            <div className="hero-actions">
              <a
                className="button button-primary"
                href="https://github.com/euiJin0"
                target="_blank"
                rel="noreferrer"
              >
                이야기 나누기 <span aria-hidden="true">↗</span>
              </a>
              <a className="text-link" href="#about">
                더 알아보기 <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <div className="idea-lab" aria-label="Eui Jin의 아이디어 조합 과정을 표현한 시뮬레이션">
            <div className="lab-header">
              <div>
                <span className="mono-label">IDEA SIMULATION</span>
                <strong>좋은 부분을 연결하는 중</strong>
              </div>
              <span className="lab-status">
                <span className="status-dot" aria-hidden="true" /> LIVE
              </span>
            </div>

            <div className="lab-canvas">
              <div className="scan-line" aria-hidden="true" />
              <div className="idea-source source-a">
                <span className="idea-code">A</span>
                <span>몰입감</span>
              </div>
              <div className="idea-source source-b">
                <span className="idea-code">B</span>
                <span>참여성</span>
              </div>
              <div className="idea-source source-c">
                <span className="idea-code">C</span>
                <span>실현성</span>
              </div>

              <div className="route route-a" aria-hidden="true" />
              <div className="route route-b" aria-hidden="true" />
              <div className="route route-c" aria-hidden="true" />

              <div className="idea-core">
                <span className="core-pulse" aria-hidden="true" />
                <span className="mono-label">SYNTHESIS</span>
                <strong>최적의 아이디어</strong>
                <small>변수 검토 · 동선 보완</small>
              </div>
            </div>

            <div className="lab-footer">
              <span>INPUTS · 03</span>
              <span>ITERATION · ACTIVE</span>
              <span>DETAIL · HIGH</span>
            </div>
          </div>
        </section>

        <section className="section about-section" id="about" aria-labelledby="about-title">
          <div className="section-index mono-label">01 / ABOUT</div>
          <div className="about-grid">
            <h2 id="about-title">한 번 더 생각하고,<br />한 칸 더 살핍니다.</h2>
            <div className="about-copy">
              <p className="lead-copy">
                저는 번뜩이는 한 사람의 아이디어보다, 서로 다른 생각에서 좋은
                부분을 발견하고 연결할 때 더 나은 답이 나온다고 믿습니다.
              </p>
              <p>
                그래서 충분히 대화하고, 메모하고, 실제처럼 시뮬레이션합니다.
                열정은 시작하게 만들고 꼼꼼함은 끝까지 완성하게 합니다. 진지하게
                몰입하되, 더 좋은 방향을 위해 생각을 유연하게 바꾸는 사람입니다.
              </p>
              <div className="keyword-row" aria-label="Eui Jin을 설명하는 키워드">
                <span>열정</span>
                <span>시뮬레이션</span>
                <span>진지함</span>
                <span>꼼꼼함</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="now" aria-labelledby="now-title">
          <div className="section-heading">
            <div>
              <span className="section-index mono-label">02 / NOW</span>
              <h2 id="now-title">요즘 오래 들여다보는 것</h2>
            </div>
            <p>
              사람을 화면 앞에 세우는 데서 끝나지 않고,
              <br />직접 움직이고 선택하게 만드는 경험을 탐구합니다.
            </p>
          </div>

          <div className="focus-grid">
            {focusAreas.map((area) => (
              <article className="focus-card" key={area.index}>
                <div className="focus-topline">
                  <span className="card-number">{area.index}</span>
                  <span className="mono-label">{area.eyebrow}</span>
                </div>
                <div className="focus-visual" aria-hidden="true">
                  <span className="orbit orbit-one" />
                  <span className="orbit orbit-two" />
                  <span className="focus-node node-one" />
                  <span className="focus-node node-two" />
                  <span className="focus-node node-three" />
                </div>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section style-section" id="style" aria-labelledby="style-title">
          <div className="section-heading">
            <div>
              <span className="section-index mono-label">03 / STYLE</span>
              <h2 id="style-title">혼자 정답을 고르기보다<br />함께 더 나은 답을 만듭니다.</h2>
            </div>
            <div className="style-note">
              <span className="status-dot" aria-hidden="true" />
              <span>OPEN TO BETTER IDEAS</span>
            </div>
          </div>

          <ol className="process-list">
            {workStyle.map((item) => (
              <li className="process-item" key={item.index}>
                <span className="process-number">{item.index}</span>
                <div className="process-title">
                  <span className="mono-label">{item.label}</span>
                  <h3>{item.title}</h3>
                </div>
                <p>{item.description}</p>
                <span className="process-arrow" aria-hidden="true">↘</span>
              </li>
            ))}
          </ol>
        </section>

        <TeamFitTest />

        <Guestbook />

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-content">
            <span className="section-index mono-label">06 / CONTACT</span>
            <h2 id="contact-title">
              서로 다른 생각이 만날 때,
              <br />더 좋은 아이디어가 시작됩니다.
            </h2>
            <p>새로운 관점과 아이디어를 나누고 싶다면 GitHub에서 저를 찾아주세요.</p>
            <a
              className="button button-primary contact-button"
              href="https://github.com/euiJin0"
              target="_blank"
              rel="noreferrer"
            >
              github.com/euiJin0 <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="contact-stamp" aria-hidden="true">
            <span>EUI JIN</span>
            <small>PASSION × PRECISION</small>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>© Eui Jin</span>
        <span>Thoughtful by nature · Based in Korea</span>
        <a href="#top">맨 위로 ↑</a>
      </footer>
    </>
  );
}
