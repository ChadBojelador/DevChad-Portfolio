import DetailPageHeader from './DetailPageHeader';
import { contactLinks, designCategories, designs } from '../data/portfolioData';

const messageLink = contactLinks.find((link) => link.label === 'Facebook')
  || contactLinks.find((link) => link.href.startsWith('mailto:'));

/** The #designs page: Chad's graphic design work, one section per category. */
export default function DesignsPage({ presentation, onBack, onImageOpen }) {
  return (
    <div className="detail-page-content designs-page">
      <DetailPageHeader
        eyebrow={presentation.eyebrow}
        title={presentation.title}
        description={presentation.description}
        onBack={onBack}
      />

      {designCategories.map((category) => {
        const items = designs.filter((design) => design.category === category.id);
        const headingId = `designs-${category.id}-title`;
        return (
          <section className="designs-category" key={category.id} aria-labelledby={headingId}>
            <div className="designs-category-heading">
              <h2 id={headingId}>{category.title}</h2>
              <p>{category.description}</p>
            </div>
            {items.length > 0 ? (
              <ul className="designs-grid">
                {items.map((design) => (
                  <li key={design.image}>
                    <button
                      className="designs-item"
                      type="button"
                      onClick={() => onImageOpen({ src: design.image, alt: design.alt || design.title })}
                      aria-label={`Expand ${design.title}`}
                    >
                      <img src={design.image} alt={design.alt || ''} loading="lazy" />
                    </button>
                    <p className="designs-item-title">{design.title}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="designs-placeholder">{category.title} will be added here soon.</p>
            )}
          </section>
        );
      })}

      {messageLink && (
        <section className="designs-closing" aria-labelledby="designs-closing-title">
          <h2 id="designs-closing-title">Need a design?</h2>
          <p>Tell me what it’s for, and I’ll take it from idea to a file ready for print or posting.</p>
          <a className="mh-button mh-button--solid" href={messageLink.href} target={messageLink.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
            Message me on {messageLink.label}
          </a>
        </section>
      )}
    </div>
  );
}
