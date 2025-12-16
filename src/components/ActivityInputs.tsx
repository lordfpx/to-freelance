import LabeledInput from "./LabeledInput";
import { cardClass, helperTextClass, sectionTitleClass } from "../constants/ui";
import { currencyFormatter } from "../state/simulation";

type ActivityInputsProps = {
	tjm: number;
	daysWorked: number;
	annualTurnover: number;
	onTjmChange: (value: number) => void;
	onDaysWorkedChange: (value: number) => void;
};

function ActivityInputs({
	tjm,
	daysWorked,
	annualTurnover,
	onTjmChange,
	onDaysWorkedChange,
}: ActivityInputsProps) {
	return (
		<div className={cardClass}>
			<div className="flex flex-col gap-3">
				<h3 className={sectionTitleClass}>Données activité</h3>
				<LabeledInput
					label="TJM HT (€)"
					value={tjm}
					tooltip="Tarif journalier moyen facturé hors taxes (sans TVA ni frais refacturés)."
					onChange={(value) => onTjmChange(Number(value) || 0)}
				/>
				<LabeledInput
					label="Jours facturés dans l'année"
					value={daysWorked}
					tooltip="Nombre de jours réellement facturés sur l'année (hors congés, prospection, administratif)."
					onChange={(value) => onDaysWorkedChange(Number(value) || 0)}
				/>
				<p className={helperTextClass}>
					Chiffre d'affaires annuel estimé :{" "}
					{currencyFormatter.format(annualTurnover)} HT
				</p>
			</div>
		</div>
	);
}

export default ActivityInputs;
