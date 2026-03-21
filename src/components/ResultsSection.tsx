import { cardClass, helperTextClass } from "../constants/ui";
import { currencyFormatter } from "../state/simulation";
import SummaryStat from "./SummaryStat";

type ResultsSectionProps = {
	resultBeforeTax: number;
	corporateTax: number;
	distributableResult: number;
	netDividends: number;
	totalTakeHome: number;
};

function ResultsSection({
	resultBeforeTax,
	corporateTax,
	distributableResult,
	netDividends,
	totalTakeHome,
}: ResultsSectionProps) {
	return (
		<div className={cardClass}>
			<div className="flex flex-col gap-3">
				<h3 className="text-2xl font-semibold text-slate-50">Résultats annuels</h3>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
					<SummaryStat
						label="Résultat avant IS"
						value={currencyFormatter.format(resultBeforeTax)}
						tone={resultBeforeTax < 0 ? "negative" : "amber"}
					/>
					<SummaryStat
						label="IS dû"
						value={currencyFormatter.format(corporateTax)}
						tone="amber"
					/>
					<SummaryStat
						label="Résultat distribuable"
						value={currencyFormatter.format(distributableResult)}
						tone={distributableResult < 0 ? "negative" : "cyan"}
					/>
					<SummaryStat
						label="Dividendes nets (PFU)"
						value={currencyFormatter.format(netDividends)}
						tone="cyan"
					/>
					<SummaryStat
						label="Revenu net total"
						value={currencyFormatter.format(totalTakeHome)}
						tone="jade"
					/>
				</div>
				<p className={helperTextClass}>
					Le revenu net total additionne la rémunération nette après prélèvement
					à la source et les dividendes après PFU (30 % par défaut). Les
					montants sont exprimés en euros et arrondis à l&apos;unité.
				</p>
			</div>
		</div>
	);
}

export default ResultsSection;
