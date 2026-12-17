"use client";
import { useEffect, useState } from "react";
import { ArrowRight, ExternalLink, Menu, X } from "lucide-react";
import { Brand } from "./brand";
import {
  decodePermissions,
  validPermissionDependencies,
} from "@/core/permissions";

function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={"site-header" + (scrolled ? " is-scrolled" : "")}>
      <div className="site-header-inner">
        <a href="/" aria-label="Klyro home">
          <Brand />
        </a>
        <button
          className="mobile-menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="site-navigation"
          onClick={() => setOpen(!open)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav
          id="site-navigation"
          className={open ? "site-nav is-open" : "site-nav"}
          aria-label="Site navigation"
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
        >
          <a href="#product" onClick={() => setOpen(false)}>
            Product
          </a>
          <a href="#workflow" onClick={() => setOpen(false)}>
            How it works
          </a>
          <a
            href="https://github.com/gnana2007/Klyro#readme"
            target="_blank"
            rel="noreferrer"
          >
            Documentation <ExternalLink size={14} />
          </a>
          <a className="nav-launch" href="/app">
            Launch app <ArrowRight size={16} />
          </a>
        </nav>
      </div>
    </header>
  );
}

function AddressEntry() {
  const [address, setAddress] = useState("");
  const valid = /^0x[0-9a-fA-F]{40}$/.test(address);
  const flags = valid ? decodePermissions(address) : [];
  return (
    <section className="address-entry" aria-labelledby="entry-title">
      <div className="entry-heading">
        <span>Start an investigation</span>
        <span>No wallet required</span>
      </div>
      <h2 id="entry-title">Which hook are you checking?</h2>
      <form action="/app" method="get">
        <input type="hidden" name="view" value="scanner" />
        <label htmlFor="entry-chain">Network</label>
        <select id="entry-chain" name="chain" defaultValue="1">
          <option value="1">Ethereum</option>
          <option value="11155111">Sepolia</option>
          <option value="8453">Base</option>
        </select>
        <label htmlFor="entry-address">Contract address</label>
        <input
          id="entry-address"
          name="address"
          placeholder="0x…"
          required
          pattern="0x[0-9a-fA-F]{40}"
          spellCheck={false}
          autoComplete="off"
          value={address}
          onChange={(event) => setAddress(event.target.value.trim())}
          aria-describedby="entry-hint"
        />
        <p id="entry-hint">
          Enter a 42-character EVM address. The workbench checks deployed code
          on your selected network.
        </p>
        <button className="primary" type="submit">
          Open investigation <ArrowRight size={17} />
        </button>
      </form>
      <div className="address-preview" aria-live="polite">
        <strong>
          {valid
            ? `${flags.filter((flag) => flag.enabled).length} of 14 permission bits enabled`
            : "An address is the starting point."}
        </strong>
        <p>
          {valid
            ? "Decoded locally from this address; deployed code and behavior have not been checked."
            : "Klyro records code, permissions and supporting observations at a specific block."}
        </p>
        {valid && !validPermissionDependencies(flags) && (
          <p className="permission-warning">
            Return-delta flags require their corresponding callbacks. This
            address has an invalid flag combination.
          </p>
        )}
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="marketing">
      <SiteHeader />
      <main id="main">
        <section className="hero marketing-container">
          <div className="hero-copy">
            <p className="section-index">Uniswap v4 hook investigations</p>
            <h1>
              Read the hook.
              <br />
              Trace the changes.
            </h1>
            <p className="hero-lead">
              Check a hook’s permissions and implementation, follow findings to
              their evidence, and compare what changed between scans.
            </p>
            <div className="hero-actions">
              <a className="editorial-link" href="/app?view=scanner">
                Investigate a hook <ArrowRight size={17} />
              </a>
            </div>
            <p className="hero-disclaimer">
              Read-only analysis. Findings are bounded observations, not a
              safety certificate.
            </p>
          </div>
          <AddressEntry />
        </section>
        <section
          id="product"
          className="marketing-container investigation-record"
        >
          <div className="section-heading">
            <p className="section-index">Inside an investigation</p>
            <h2>See the observation behind the finding.</h2>
            <p>
              Each report keeps the contract, network, block and method
              together.
            </p>
          </div>
          <dl className="record-rows">
            <div>
              <dt>Permissions</dt>
              <dd>
                All fourteen address flags, including return-delta capabilities
                and callback dependencies.
              </dd>
              <dd>Address-derived</dd>
            </div>
            <div>
              <dt>Implementation</dt>
              <dd>
                Runtime bytecode, recognized proxy targets, ownership reads and
                source-verification status.
              </dd>
              <dd>Block-pinned</dd>
            </div>
            <div>
              <dt>Findings</dt>
              <dd>
                Deterministic rules linked to raw observations. Missing evidence
                stays unknown.
              </dd>
              <dd>Inspectable</dd>
            </div>
            <div>
              <dt>Changes</dt>
              <dd>
                Compare two saved scans of the same hook to see code,
                implementation and finding changes.
              </dd>
              <dd>History required</dd>
            </div>
          </dl>
        </section>
        <section id="workflow" className="marketing-container compact-workflow">
          <h2>From contract to saved record.</h2>
          <ol>
            <li>
              <strong>Choose the network and address.</strong>
              <p>Scan deployed code without connecting a wallet.</p>
            </li>
            <li>
              <strong>Read the findings and evidence.</strong>
              <p>
                Inspect the method, observed block and limits of each claim.
              </p>
            </li>
            <li>
              <strong>Compare or export.</strong>
              <p>
                Rescan to compare observations, or save a Hook Passport with a
                reproducible report hash.
              </p>
            </li>
          </ol>
          <a className="editorial-link" href="/app?view=history">
            Open scan history <ArrowRight size={17} />
          </a>
        </section>
        <section className="marketing-container scope-note">
          <h2>What this can tell you.</h2>
          <p>
            A scan checks selected code and state at one block. It does not
            prove every execution path or predict future behavior. Report
            integrity and a match against current code are separate checks.
          </p>
          <p>
            Optional 0G explanations require configured credits. Chainlink CRE
            publication requires operator setup; authenticated runtime
            simulation remains pending. These integrations do not gate read-only
            analysis.
          </p>
          <a
            href="https://github.com/gnana2007/Klyro#readme"
            target="_blank"
            rel="noreferrer"
          >
            Read the method and setup requirements <ExternalLink size={14} />
          </a>
        </section>
      </main>
      <footer className="site-footer">
        <div className="marketing-container">
          <Brand />
          <p>Uniswap v4 hook investigation.</p>
          <div>
            <a href="/app">Workbench</a>
            <a
              href="https://github.com/gnana2007/Klyro"
              target="_blank"
              rel="noreferrer"
            >
              Source & documentation
            </a>
          </div>
          <small>Bounded investigation, not a safety certificate.</small>
        </div>
      </footer>
    </div>
  );
}
