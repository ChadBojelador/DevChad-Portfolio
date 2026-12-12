/** The intro panel at the top of each detail page, with a way back home. */
export default function DetailPageHeader({ eyebrow, title, description, onBack }) {
  return (
    <header className="detail-page-header glass-panel">
      <button className="detail-back-button" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to home
      </button>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}
