export default function Method() {
  return (
    <>
      <h2>Methodology</h2>
      <p>
        Public activity cannot measure developer ability. Missing dimensions are
        omitted. Divide the weighted sum by the available weight and round.
        Coverage measures weights, not sample size.
      </p>
      <h3>Weights and targets</h3>
      <p>
        Consistency (25) reaches full marks at two active days per week on
        average. Collaboration (15) scales to 20 pull requests plus reviews over
        a year. Diversity (10) scales to five languages. Each caps at 100.
      </p>
      <p>
        Documentation (20) averages README presence and size ≥1,000 bytes, a
        rough completeness signal. Organization (15) averages description,
        topics and license. Maintenance (15) measures the share pushed within
        180 days excluding archived projects. Completed projects can be inactive
        by design. Radar community counts stars plus forks up to 50.
      </p>
      <h3>Sampling</h3>
      <p>
        Up to 300 recently pushed public repositories, including forks for
        totals. Language bytes cover six, originals first. Scoring uses
        originals only for languages and repository checks. Health averages
        available checks on three recent originals, including test paths,
        workflows, contributing files and issue templates. File names cannot
        establish coverage or quality.
      </p>
      <p>
        Streaks count consecutive active calendar days through the last returned
        day. Personas use the first match in order of 100 active days, 20 pull
        requests and reviews combined, five languages, five originals or one
        original.
      </p>
    </>
  );
}
