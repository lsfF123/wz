/**
 * Test setup helper — builds the minimal DOM that main.js expects on load.
 * Call `setupDOM()` in a beforeEach, then `require('../main')` to get exports.
 */

function setupDOM() {
  document.body.className = '';
  document.body.innerHTML = `
    <!-- Cursor -->
    <div class="cursor-dot" id="cursorDot"></div>
    <div class="cursor-ring" id="cursorRing"></div>

    <!-- Loader -->
    <div class="loader" id="loader">
      <svg class="loader-circle-sweep" viewBox="0 0 220 220">
        <circle cx="110" cy="110" r="100" id="loaderSweep"/>
      </svg>
      <span class="loader-number" id="loaderNumber">3</span>
    </div>

    <!-- Navbar -->
    <nav class="navbar" id="navbar">
      <ul class="nav-links" id="navLinks">
        <li><a href="#hero" class="nav-link active" data-section="hero" data-i18n="nav_home">Home</a></li>
        <li><a href="#about" class="nav-link" data-section="about" data-i18n="nav_about">About</a></li>
        <li><a href="#projects" class="nav-link" data-section="projects" data-i18n="nav_portfolio">Portfolio</a></li>
        <li><a href="#hobbies" class="nav-link" data-section="hobbies" data-i18n="nav_hobbies">Hobbies</a></li>
        <li><a href="#contact" class="nav-link" data-section="contact" data-i18n="nav_contact">Contact</a></li>
      </ul>
      <div class="nav-toggle" id="navToggle"><span></span><span></span><span></span></div>
      <button id="langToggle"><span class="lang-active">EN</span><span>/</span><span class="lang-inactive">中文</span></button>
      <button id="themeToggle"><span class="theme-icon">☀️</span></button>
    </nav>

    <!-- Hero -->
    <section id="hero">
      <div id="heroParticles"></div>
      <span id="typewriter"></span>
      <div class="hero-bg-layer" data-speed="0.5"></div>
      <img class="hero-photo-main" src="photo1.jpg" />
      <span id="countdownNum">8</span>
    </section>

    <!-- About -->
    <section id="about" data-anim="fly-in">
      <div class="section-header"><h2 class="section-title anim-fly-in" data-i18n="about_title">About Me</h2></div>
      <div class="about-grid">
        <div class="stat-number" data-target="15">0</div>
        <div class="stat-number" data-target="3">0</div>
        <div class="stat-number" data-target="50">0</div>
      </div>
      <div class="skill-fill" data-width="90" style="width:0"></div>
      <div class="skill-fill" data-width="85" style="width:0"></div>
    </section>

    <!-- Projects -->
    <section id="projects" data-anim="flip-in">
      <div class="section-header"><h2 class="section-title" data-i18n="portfolio_title">Selected Works</h2></div>
      <div class="filter-buttons">
        <button class="filter-btn active" data-filter="all" data-i18n="filter_all">All</button>
        <button class="filter-btn" data-filter="Music Video" data-i18n="filter_video">Music Video</button>
        <button class="filter-btn" data-filter="Design" data-i18n="filter_design">Design</button>
        <button class="filter-btn" data-filter="Writing" data-i18n="filter_writing">Writing</button>
      </div>
      <div class="project-card" data-category="Music Video" onclick="openProjectModal(0)">
        <div class="card-image"><img src="img1.jpg" /></div>
        <h3 data-i18n="p0_title">Alaska Gulf</h3>
      </div>
      <div class="project-card" data-category="Design" onclick="openProjectModal(1)">
        <div class="card-image"><img src="img2.jpg" /></div>
        <h3 data-i18n="p1_title">Original Anime Character</h3>
      </div>
      <div class="project-card" data-category="Writing" onclick="openProjectModal(5)">
        <div class="card-image"><img src="img3.jpg" /></div>
        <h3 data-i18n="p5_title">Literary Works</h3>
      </div>
    </section>

    <!-- Hobbies -->
    <section id="hobbies">
      <div class="section-header"><h2 class="section-title" data-i18n="hobbies_title">Hobbies</h2></div>
    </section>

    <!-- Interactive -->
    <section id="interactive" data-anim="zoom-in">
      <div class="interactive-card"></div>
      <div class="interactive-card"></div>
      <div class="color-swatch"></div>
      <div class="color-swatch"></div>
      <div class="color-swatch"></div>
      <div class="color-swatch"></div>
      <div class="color-swatch"></div>
    </section>

    <!-- Quiz overlay -->
    <div id="quizOverlay"><div id="quizContent"></div></div>

    <!-- Resources overlay -->
    <div id="resourcesOverlay"></div>

    <!-- QR overlay -->
    <div id="qrOverlay"></div>

    <!-- Project Modal -->
    <div id="projectModal">
      <img id="modalImage" src="" alt="" />
      <span id="modalCategory"></span>
      <h2 id="modalTitle"></h2>
      <p id="modalDesc"></p>
      <span id="modalClient"></span>
      <span id="modalDate"></span>
      <span id="modalRole"></span>
      <p id="modalProcess"></p>
      <div id="modalGallery"></div>
    </div>

    <!-- Video Modal -->
    <div id="videoOverlay">
      <video id="videoModalPlayer"><source id="videoModalSource" src="" /></video>
    </div>

    <!-- Photo Viewer -->
    <div id="photoViewer">
      <img id="photoViewerImg" src="" />
    </div>

    <!-- Contact -->
    <section id="contact" data-anim="rise-up">
      <div class="contact-grid">
        <form id="contactForm" onsubmit="handleSubmit(event)">
          <input name="name" /><input name="email" /><input name="subject" /><textarea name="message"></textarea>
          <button type="submit" data-i18n="form_submit">Send Message</button>
        </form>
        <div id="formSuccess"></div>
      </div>
    </section>

    <!-- Showcase -->
    <div id="showcaseTrack"><div class="showcase-item">A</div><div class="showcase-item">B</div></div>

    <!-- Parallax wall -->
    <div id="pwScrollContainer">
      <div id="parallaxWall">
        <div class="pw-img" data-speed="0.6"></div>
      </div>
    </div>

    <!-- Footer -->
    <footer></footer>
  `;
}

module.exports = { setupDOM };
