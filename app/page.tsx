"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const steps = [
  [
    "01",
    "Add or update dependencies",
    "A developer changes an npm package and its lockfile.",
  ],
  [
    "02",
    "Run the security scan",
    "Use the project command to examine declared npm dependencies.",
  ],
  [
    "03",
    "Dependency analysis",
    "Components are identified and matched with known vulnerability data.",
  ],
  ["04", "Generate reports", "A completed scan writes HTML and JSON output."],
  [
    "05",
    "Review findings",
    "Check severity, CVEs, dependency paths, affected versions, and fixes.",
  ],
  [
    "06",
    "Remediate and verify",
    "Apply compatible fixes, then rerun the scan and project checks.",
  ],
];

export default function Home() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".hero");
    const foundation = document.querySelector<HTMLElement>(".foundation");
    const reports = document.querySelector<HTMLElement>(".reports");
    const limits = document.querySelector<HTMLElement>(".limits");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const sections = document.querySelectorAll<HTMLElement>(
      "main > section:not(.hero), main > .siteFooter",
    );
    const workflowList = document.querySelector<HTMLOListElement>(
      ".workflow ol",
    );
    const workflowSteps = workflowList
      ? Array.from(workflowList.querySelectorAll<HTMLElement>("li"))
      : [];
    const orbitNodes = Array.from(
      document.querySelectorAll<SVGCircleElement>(
        ".heroConstellation .orbitNode",
      ),
    );
    let observer: IntersectionObserver | undefined;
    if (!reducedMotion && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
      );
      root.classList.add("motion-enabled");
      sections.forEach((section) => {
        section.classList.add("scroll-reveal");
        observer?.observe(section);
      });
    }

    const removeListeners: (() => void)[] = [];
    let frameId = 0;
    let settleTimer: number | undefined;
    let previousScrollY = window.scrollY;
    const getSectionProgress = (section: HTMLElement) => {
      const bounds = section.getBoundingClientRect();
      return Math.max(
        0,
        Math.min(
          1,
          (window.innerHeight - bounds.top) /
            (window.innerHeight + section.offsetHeight),
        ),
      );
    };
    const updateScrollEffects = () => {
      frameId = 0;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        root.scrollHeight - window.innerHeight,
      );
      const heroProgress = hero
        ? Math.min(scrollY / Math.max(hero.offsetHeight, 1), 1)
        : 0;

      root.style.setProperty(
        "--scroll-progress",
        String(Math.min(scrollY / maxScroll, 1)),
      );
      if (!reducedMotion) {
        const scrollDelta = scrollY - previousScrollY;
        previousScrollY = scrollY;
        const scrollVelocity = Math.min(Math.abs(scrollDelta) / 60, 1);
        root.style.setProperty(
          "--scroll-glow",
          `${scrollVelocity * 10}px`,
        );
        root.style.setProperty(
          "--scan-intensity",
          String(0.24 + scrollVelocity * 0.42),
        );
        const heroScroll = Math.min(scrollY, hero?.offsetHeight ?? 0);
        root.style.setProperty(
          "--scroll-drift",
          `${Math.max(-18, Math.min(18, scrollDelta * -0.22))}px`,
        );
        root.style.setProperty(
          "--hero-parallax-back",
          `${heroScroll * 0.12}px`,
        );
        root.style.setProperty(
          "--hero-parallax-front",
          `${heroScroll * -0.055}px`,
        );
        root.style.setProperty(
          "--hero-content-shift",
          `${heroProgress * -36}px`,
        );
        root.style.setProperty(
          "--hero-content-opacity",
          String(1 - heroProgress * 0.45),
        );
        root.style.setProperty(
          "--hero-orbit-scale",
          String(1 - heroProgress * 0.08),
        );
        root.style.setProperty(
          "--hero-orbit-rotation",
          `${heroProgress * 18}deg`,
        );
        if (foundation) {
          const progress = getSectionProgress(foundation);
          foundation.style.setProperty(
            "--foundation-parallax",
            `${progress * -96}px`,
          );
          foundation.style.setProperty(
            "--foundation-rotation",
            `${(progress - 0.5) * 4}deg`,
          );
        }

        if (reports) {
          const progress = getSectionProgress(reports);
          const movement = window.innerWidth <= 800 ? 2 : 6;
          reports.style.setProperty(
            "--reports-tilt",
            `${(0.5 - progress) * movement}deg`,
          );
          reports.style.setProperty(
            "--reports-shift",
            `${(0.5 - progress) * movement * 3}px`,
          );
        }

        if (limits) {
          const progress = getSectionProgress(limits);
          const ringScale =
            0.82 + (1 - Math.abs(progress - 0.5) * 2) * 0.28;
          limits.style.setProperty(
            "--limits-rotation",
            `${(progress - 0.5) * 120}deg`,
          );
          limits.style.setProperty("--limits-scale", String(ringScale));
        }

        if (workflowList) {
          const bounds = workflowList.getBoundingClientRect();
          const anchor = window.innerHeight * 0.55;
          let activeIndex = -1;
          let nearestDistance = Infinity;

          workflowSteps.forEach((step, index) => {
            const stepBounds = step.getBoundingClientRect();
            if (stepBounds.bottom <= 0 || stepBounds.top >= window.innerHeight) {
              return;
            }
            const distance = Math.abs(
              stepBounds.top + stepBounds.height / 2 - anchor,
            );
            if (distance < nearestDistance) {
              nearestDistance = distance;
              activeIndex = index;
            }
          });
          workflowSteps.forEach((step, index) => {
            step.classList.toggle("active", index === activeIndex);
          });
          const progress = Math.max(
            0,
            Math.min(1, (anchor - bounds.top) / Math.max(bounds.height, 1)),
          );
          const stageIndex =
            activeIndex >= 0
              ? activeIndex
              : Math.round(progress * Math.max(workflowSteps.length - 1, 0));
          workflowList.style.setProperty("--workflow-progress", String(progress));
          orbitNodes.forEach((node, index) => {
            node.classList.toggle("is-scanned", index < stageIndex);
            node.classList.toggle("is-active", index === stageIndex);
          });
        }
      }
    };
    const handleScroll = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(updateScrollEffects);
      }
      if (!reducedMotion) {
        if (settleTimer !== undefined) {
          window.clearTimeout(settleTimer);
        }
        settleTimer = window.setTimeout(() => {
          root.style.setProperty("--scroll-drift", "0px");
          root.style.setProperty("--scroll-glow", "0px");
          root.style.setProperty("--scan-intensity", "0.24");
          settleTimer = undefined;
        }, 120);
      }
    };

    updateScrollEffects();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    removeListeners.push(() => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    });

    if (!reducedMotion && finePointer) {
      if (hero) {
        const trackHeroPointer = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const bounds = hero.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width;
          const y = (event.clientY - bounds.top) / bounds.height;
          hero.style.setProperty("--pointer-x", `${x * 100}%`);
          hero.style.setProperty("--pointer-y", `${y * 100}%`);
          hero.style.setProperty(
            "--hero-orbit-tilt",
            `${(x - 0.5) * 8}deg`,
          );
          let closestIndex = -1;
          let closestDistance = Infinity;
          const focusRadius = Math.max(bounds.width, bounds.height) * 0.09;
          orbitNodes.forEach((node, index) => {
            const nodeBounds = node.getBoundingClientRect();
            const distance = Math.hypot(
              event.clientX - (nodeBounds.left + nodeBounds.width / 2),
              event.clientY - (nodeBounds.top + nodeBounds.height / 2),
            );
            if (distance < closestDistance && distance <= focusRadius) {
              closestDistance = distance;
              closestIndex = index;
            }
          });
          orbitNodes.forEach((node, index) => {
            node.classList.toggle("is-focused", index === closestIndex);
          });
        };
        const resetHeroPointer = () => {
          hero.style.removeProperty("--pointer-x");
          hero.style.removeProperty("--pointer-y");
          hero.style.removeProperty("--hero-orbit-tilt");
          orbitNodes.forEach((node) => node.classList.remove("is-focused"));
        };
        hero.addEventListener("pointermove", trackHeroPointer);
        hero.addEventListener("pointerleave", resetHeroPointer);
        removeListeners.push(() => {
          hero.removeEventListener("pointermove", trackHeroPointer);
          hero.removeEventListener("pointerleave", resetHeroPointer);
          resetHeroPointer();
        });
      }

      const magneticElements = document.querySelectorAll<HTMLElement>(
        ".button, .pill, .command button",
      );
      magneticElements.forEach((element) => {
        const moveMagnet = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const bounds = element.getBoundingClientRect();
          const x = (event.clientX - bounds.left - bounds.width / 2) * 0.12;
          const y = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
          element.style.setProperty(
            "--magnetic-x",
            `${Math.max(-8, Math.min(8, x))}px`,
          );
          element.style.setProperty(
            "--magnetic-y",
            `${Math.max(-6, Math.min(6, y))}px`,
          );
        };
        const resetMagnet = () => {
          element.style.removeProperty("--magnetic-x");
          element.style.removeProperty("--magnetic-y");
        };
        element.addEventListener("pointermove", moveMagnet);
        element.addEventListener("pointerleave", resetMagnet);
        removeListeners.push(() => {
          element.removeEventListener("pointermove", moveMagnet);
          element.removeEventListener("pointerleave", resetMagnet);
          resetMagnet();
        });
      });

      const tiltElements = document.querySelectorAll<HTMLElement>(
        ".terminal, .command, .cards article, .reportGrid article, .notesGrid article",
      );
      tiltElements.forEach((element) => {
        const tilt = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const bounds = element.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - 0.5;
          const y = (event.clientY - bounds.top) / bounds.height - 0.5;
          element.style.setProperty("--card-tilt-x", `${y * -5}deg`);
          element.style.setProperty("--card-tilt-y", `${x * 5}deg`);
        };
        const resetTilt = () => {
          element.style.removeProperty("--card-tilt-x");
          element.style.removeProperty("--card-tilt-y");
        };
        element.addEventListener("pointermove", tilt);
        element.addEventListener("pointerleave", resetTilt);
        removeListeners.push(() => {
          element.removeEventListener("pointermove", tilt);
          element.removeEventListener("pointerleave", resetTilt);
          resetTilt();
        });
      });
    }

    return () => {
      observer?.disconnect();
      removeListeners.forEach((removeListener) => removeListener());
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
      if (settleTimer !== undefined) {
        window.clearTimeout(settleTimer);
      }
      sections.forEach((section) => {
        section.classList.remove("scroll-reveal", "is-visible");
      });
      root.classList.remove("motion-enabled");
      [
        "--scroll-progress",
        "--scroll-drift",
        "--scroll-glow",
        "--scan-intensity",
        "--hero-parallax-back",
        "--hero-parallax-front",
        "--hero-content-shift",
        "--hero-content-opacity",
        "--hero-orbit-scale",
        "--hero-orbit-rotation",
      ].forEach((property) => root.style.removeProperty(property));
      foundation?.style.removeProperty("--foundation-parallax");
      foundation?.style.removeProperty("--foundation-rotation");
      reports?.style.removeProperty("--reports-tilt");
      reports?.style.removeProperty("--reports-shift");
      limits?.style.removeProperty("--limits-rotation");
      limits?.style.removeProperty("--limits-scale");
      workflowList?.style.removeProperty("--workflow-progress");
      orbitNodes.forEach((node) => {
        node.classList.remove("is-scanned", "is-active", "is-focused");
      });
    };
  }, []);

  async function copy() {
    await navigator.clipboard.writeText("npm run security:check");
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  return (
    <main>
      <div className="scrollProgress" aria-hidden="true" />
      <a className="skip" href="#workflow">
        Skip to workflow
      </a>
      <section className="hero" id="top">
        <div className="heroConstellation" aria-hidden="true">
          <svg viewBox="0 0 520 520" role="presentation">
            <circle className="orbit orbitOuter" cx="260" cy="260" r="220" />
            <circle className="orbit orbitDepth" cx="260" cy="260" r="188" />
            <circle className="orbit orbitInner" cx="260" cy="260" r="154" />
            <path
              className="orbitPath"
              d="m110 185 104-85 154 42 57 143-108 127-156-41-55-133 162 47 104-143"
            />
            <circle className="orbitNode nodeOne" cx="110" cy="185" r="8" />
            <circle className="orbitNode nodeTwo" cx="214" cy="100" r="6" />
            <circle className="orbitNode nodeThree" cx="368" cy="142" r="10" />
            <circle className="orbitNode nodeFour" cx="425" cy="285" r="6" />
            <circle className="orbitNode nodeFive" cx="317" cy="412" r="9" />
            <circle className="orbitNode nodeSix" cx="161" cy="371" r="6" />
            <circle className="orbitCore" cx="260" cy="260" r="23" />
          </svg>
        </div>
        <nav>
          <a
            className="brand"
            href="#top"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: ".45rem",
              whiteSpace: "nowrap",
            }}
          >
            <Image src="/icon.svg" alt="" width={24} height={24} />
            <span>
              Dependency Check <em>Demo</em>
            </span>
          </a>
          <div>
            <a href="#workflow">Workflow</a>
            <a href="#reports">Reports</a>
            <a
              className="pill"
              href="https://github.com/IbrahimShaheen103/dependency-check"
              target="_blank"
              rel="noreferrer"
            >
              GitHub ↗
            </a>
          </div>
        </nav>
        <div className="heroGrid">
          <div>
            <p className="tag">● &nbsp;OWASP DEPENDENCY-CHECK DEMO</p>
            <h1>
              <span className="heroTitleLine">Dependency Security</span>
              <br />
              <span className="heroTitleLine">
                Starts With <i>Awareness.</i>
              </span>
            </h1>
            <p className="summary">
              A practical frontend developer demo for identifying known
              vulnerabilities in third-party npm dependencies—before they become
              production surprises.
            </p>
            <p className="actions">
              <a className="button solid" href="#workflow">
                Explore the workflow ↓
              </a>
              <a
                className="button"
                href="https://github.com/IbrahimShaheen103/dependency-check#readme"
                target="_blank"
                rel="noreferrer"
              >
                Read the README ↗
              </a>
            </p>
          </div>
          <aside className="terminal" aria-label="Dependency scan illustration">
            <header>
              <span>● SCAN PIPELINE</span>
              <strong>READY</strong>
            </header>
            <div className="terminalBody">
              <code>
                <b>$</b> npm run security:check
              </code>
              <div className="progress">
                <span />
              </div>
              <div className="checks">
                <span>✓ Lockfile</span>
                <span>✓ NVD / CVEs</span>
                <span>✓ Reports</span>
              </div>
            </div>
            <footer>
              dependency-check <span>npm-focused analysis</span>
            </footer>
          </aside>
        </div>
      </section>
      <section className="section foundation">
        <label>01 / FOUNDATION</label>
        <div className="two">
          <h2>
            Know what you
            <br />
            ship <i>with.</i>
          </h2>
          <div>
            <p className="lead">
              Software Composition Analysis (SCA) helps teams understand the
              third-party components that make up an application.
            </p>
            <p>
              OWASP Dependency-Check identifies dependencies and checks
              identified components against known vulnerability information such
              as the National Vulnerability Database (NVD) and CVEs. It makes
              the npm dependency tree a deliberate part of delivery.
            </p>
            <aside className="notice">
              <b>⌁</b>
              <span>
                <strong>Important scope:</strong> Dependency-Check is not a
                complete application security scanner. It complements SAST,
                secret scanning, code review, and penetration testing—it does
                not replace them.
              </span>
            </aside>
          </div>
        </div>
      </section>
      <section className="section workflow" id="workflow">
        <label>02 / DEVELOPER WORKFLOW</label>
        <div className="heading">
          <h2>
            From install to
            <br />
            <i>informed action.</i>
          </h2>
          <p>
            Security scanning belongs in the same rhythm as dependency updates,
            reviews, and releases.
          </p>
        </div>
        <ol>
          {steps.map(([n, t, d], i) => (
            <li key={n}>
              <span>{n}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
              {i === 1 ? <code>npm run security:check</code> : <b>↘</b>}
            </li>
          ))}
        </ol>
      </section>
      <section className="section timing">
        <label>03 / HABIT</label>
        <h2>
          Run scans when
          <br />
          the context is <i>fresh.</i>
        </h2>
        <div className="cards">
          <article>
            <b>⌘</b>
            <h3>During development</h3>
            <p>
              Run a scan after adding or updating dependencies, while the change
              is easy to understand and test.
            </p>
          </article>
          <article>
            <b>↗</b>
            <h3>Before pull requests &amp; releases</h3>
            <p>
              Review newly introduced and existing findings alongside normal
              project checks.
            </p>
          </article>
          <article>
            <b>◷</b>
            <h3>After release</h3>
            <p>
              Scan periodically. New vulnerabilities can be disclosed after a
              dependency was initially considered safe.
            </p>
          </article>
        </div>
      </section>
      <section className="run">
        <div>
          <label>04 / RUN LOCALLY</label>
          <h2>
            One command.
            <br />
            <i>Useful context.</i>
          </h2>
          <p>
            This demo requires Node.js, npm, Java, and a local NVD API key in{" "}
            <code>.nvd-api-key.local</code>. The key stays local and must never
            be committed.
          </p>
        </div>
        <div className="command">
          <label>TERMINAL</label>
          <div>
            <code>
              <b>$</b> npm run security:check
            </code>
            <button onClick={copy}>{copied ? "Copied" : "Copy"}</button>
          </div>
          <p>
            The scan uses the project&apos;s lockfile as its reproducible
            dependency input.
          </p>
        </div>
      </section>
      <section className="section reports" id="reports">
        <label>05 / OUTPUT</label>
        <div className="heading">
          <h2>
            Reports for people
            <br />
            and <i>pipelines.</i>
          </h2>
          <p>
            Confirm the latest scan completed successfully before relying on a
            report. Stale output is not a security decision.
          </p>
        </div>
        <div className="reportGrid">
          <article>
            <b>HTML</b>
            <h3>HTML Report</h3>
            <code>
              dc-report-latest/
              <wbr />
              dependency-check-report.html
            </code>
            <p>
              Human-readable output for browsing findings, evidence, and
              vulnerability details.
            </p>
          </article>
          <article>
            <b>JSON</b>
            <h3>JSON Report</h3>
            <code>
              dc-report-latest/
              <wbr />
              dependency-check-report.json
            </code>
            <p>
              Structured output for automation, parsing, and comparison in other
              workflows.
            </p>
          </article>
        </div>
      </section>
      <section className="section review">
        <div>
          <label>06 / JUDGMENT</label>
          <h2>
            A finding is the
            <br />
            start of the <i>review.</i>
          </h2>
          <p>
            Reports provide evidence, not a final verdict. Use them to guide an
            informed technical investigation.
          </p>
        </div>
        <div className="reviews">
          {[
            [
              "Severity",
              "Use Critical, High, Medium, and Low as a starting point—not a substitute for context.",
            ],
            [
              "CVE identifiers",
              "Verify the affected component, conditions, and current guidance.",
            ],
            [
              "Dependency path",
              "Determine whether a finding is direct or transitive.",
            ],
            [
              "Versions",
              "Confirm affected ranges and compatible fixed versions.",
            ],
            [
              "Technical validation",
              "A reported vulnerability is not automatically exploitable.",
            ],
          ].map(([a, b]) => (
            <article key={a}>
              <h3>{a}</h3>
              <p>{b}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section notes">
        <label>07 / CONFIGURATION NOTES</label>
        <h2>
          Purpose-built for
          <br />
          this <i>npm demo.</i>
        </h2>
        <div className="notesGrid">
          <article>
            <b>01</b>
            <h3>npm-focused analysis</h3>
            <p>
              Node Package and Node Audit inspect the npm dependency tree and
              lockfile.
            </p>
          </article>
          <article>
            <b>02</b>
            <h3>Relevant analyzers only</h3>
            <p>
              Yarn Audit and .NET Assembly analysis are disabled for this
              npm-only project.
            </p>
          </article>
          <article>
            <b>03</b>
            <h3>Secret stays local</h3>
            <p>
              The NVD API key is read from an ignored local file and never
              stored in source.
            </p>
          </article>
          <article>
            <b>04</b>
            <h3>Coverage has limits</h3>
            <p>
              OSS Index availability depends on required credentials. Data
              freshness affects each scan.
            </p>
          </article>
        </div>
      </section>
      <section className="limits">
        <div>
          <label>08 / KEEP IN MIND</label>
          <h2>
            Scanning is a<br />
            <i>signal</i>, not a verdict.
          </h2>
        </div>
        <ul>
          <li>A successful scan does not mean zero vulnerabilities.</li>
          <li>Data freshness and component identification affect results.</li>
          <li>Dependency-Check does not prove application code is secure.</li>
          <li>Every finding needs developer investigation and validation.</li>
        </ul>
      </section>
      <footer className="siteFooter">
        <span className="brand">
          <b>⌁</b> Dependency Check <em>Demo</em>
        </span>
        <p>
          Educational project—not a certification or guarantee that an
          application is secure.
        </p>
        <div>
          <a
            href="https://owasp.org/www-project-dependency-check/"
            target="_blank"
            rel="noreferrer"
          >
            OWASP ↗
          </a>
          <a
            href="https://github.com/IbrahimShaheen103/dependency-check"
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>
          <a
            href="https://github.com/IbrahimShaheen103/dependency-check#readme"
            target="_blank"
            rel="noreferrer"
          >
            README ↗
          </a>
        </div>
      </footer>
    </main>
  );
}
