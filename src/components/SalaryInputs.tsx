import { cardClass, sectionTitleClass } from "../constants/ui";
import { currencyFormatter } from "../state/simulation";
import InlineDetail from "./InlineDetail";
import LabeledInput from "./LabeledInput";

type SalaryInputsProps = {
	monthlyNetSalary: number;
	monthlyTaxRate: number;
	annualNetSalary: number;
	annualGrossSalary: number;
	annualEmployerContrib: number;
	totalPayrollCost: number;
	netSalaryAfterWithholding: number;
	onMonthlyNetSalaryChange: (value: number) => void;
	onMonthlyTaxRateChange: (value: number) => void;
};

function parseLocaleDecimal(value: string) {
	return Number(value.replace(",", "."));
}

function SalaryInputs({
	monthlyNetSalary,
	monthlyTaxRate,
	annualNetSalary,
	annualGrossSalary,
	annualEmployerContrib,
	totalPayrollCost,
	netSalaryAfterWithholding,
	onMonthlyNetSalaryChange,
	onMonthlyTaxRateChange,
}: SalaryInputsProps) {
	return (
		<div className={cardClass}>
			<div className="flex flex-col gap-3">
				<h3 className={sectionTitleClass}>Rémunération salariale</h3>
				<LabeledInput
					label="Salaire net mensuel visé (€)"
					value={monthlyNetSalary}
					tooltip="Salaire net que vous souhaitez toucher sur la fiche de paie chaque mois."
					onChange={(value) => onMonthlyNetSalaryChange(Number(value) || 0)}
				/>
				<LabeledInput
					label="Taux de prélèvement à la source mensuel"
					suffix="%"
					value={(monthlyTaxRate * 100).toFixed(1).replace(".", ",")}
					tooltip="Taux communiqué par l'administration fiscale appliqué sur votre salaire net."
					onChange={(value) =>
						onMonthlyTaxRateChange((parseLocaleDecimal(value) || 0) / 100)
					}
				/>
				<div className="my-2 h-px w-full bg-white/10" />
				<div className="flex flex-col gap-2 text-sm text-white/80">
					<InlineDetail
						label="Net annuel"
						value={currencyFormatter.format(annualNetSalary)}
					/>
					<InlineDetail
						label="Salaire brut annuel"
						value={currencyFormatter.format(annualGrossSalary)}
					/>
					<InlineDetail
						label="Charges patronales"
						value={currencyFormatter.format(annualEmployerContrib)}
						tooltip="Cotisations employeur ajoutées au salaire brut (URSSAF, retraite, etc.)."
					/>
					<InlineDetail
						label="Coût total de la rémunération"
						value={currencyFormatter.format(totalPayrollCost)}
						tooltip="Salaire brut + charges patronales, soit ce que coûte le bulletin de paie à la société."
					/>
					<InlineDetail
						label="Net après PAS"
						value={currencyFormatter.format(netSalaryAfterWithholding)}
						tooltip="Salaire net après application du prélèvement à la source renseigné."
					/>
				</div>
			</div>
		</div>
	);
}

export default SalaryInputs;
