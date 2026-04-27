function SectionCard({ title, subtitle, children, actions }) {
  return (
    <section className="section-card">
      <header className="section-card__header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {actions}
      </header>
      <div className="section-card__body">{children}</div>
    </section>
  );
}

export default SectionCard;
