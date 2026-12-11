// Soft blush, sky, lilac and mint glows that drift slowly behind a page.
// "fixed" covers the whole screen behind a page's content; "contained" fills
// its nearest positioned parent (the parent needs `isolation: isolate`).
// Styles live in app/[locale]/(public)/public-shell.css.
export function PageAurora({ contained = false }: { contained?: boolean }) {
  return (
    <div className={`page-aurora ${contained ? "page-aurora--contained" : "page-aurora--fixed"}`} aria-hidden="true">
      <span className="page-aurora-blush" />
      <span className="page-aurora-sky" />
      <span className="page-aurora-lilac" />
      <span className="page-aurora-mint" />
    </div>
  );
}
