import { TravellingTabs } from './react.tsx';

const canteen: [string, string, string, [string, string][]][] = [
  ['Breakfast', 'Porridge', 'Until nine', [['With milk', '2.10'], ['With an opinion', '2.10'], ['Plain', '1.80']]],
  ['Lunch', 'Porridge, fried', 'Noon to two', [['With an egg', '4.60'], ['With two eggs', '5.40'], ['Without porridge', '5.40']]],
  ['Supper', 'Soup', 'From six', [['Of the day', '3.90'], ['Of yesterday', '2.90'], ['Ask about the colour', '0.00']]],
  ['After ten', 'Toast', 'Knock twice', [['One side', '1.20'], ['Both sides', '1.60'], ['All sides', '2.00']]],
];

const css = `
.canteen { width: min(640px, 92vw); }
.meal-card { display: grid; grid-template-columns: 1fr auto; gap: 26px 20px; padding: 30px 32px 34px; }
.meal-card h3 { margin: 0; font-size: clamp(40px, 9vw, 74px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.9; }
.meal-card > span { padding-top: 6px; font-size: 16px; color: var(--slate); }
.meal-card dl { display: grid; grid-column: 1 / -1; grid-template-columns: 1fr auto; gap: 9px 20px; margin: 0; font-size: 18px; }
.meal-card dd { margin: 0; font-variant-numeric: tabular-nums; }
@media (max-width: 560px) { .tabs-list { padding: 0 14px; } .tabs-list button { padding: 0 14px; font-size: 16px; } .meal-card { padding: 24px 22px 26px; } .meal-card > span { grid-row: 1; } .meal-card { grid-template-columns: 1fr; } }
`;

export const Demo = (props: object) => (
  <div className="canteen">
    <style>{css}</style>
    <TravellingTabs
      label="What there is today"
      {...props}
      tabs={canteen.map(([name, dish, when, ways]) => ({
        name,
        body: (
          <div className="meal-card">
            <h3>{dish}</h3>
            <span>{when}</span>
            <dl>
              {ways.map(([way, price]) => (
                <div key={way} style={{ display: 'contents' }}>
                  <dt>{way}</dt>
                  <dd>{price}</dd>
                </div>
              ))}
            </dl>
          </div>
        ),
      }))}
    />
  </div>
);
