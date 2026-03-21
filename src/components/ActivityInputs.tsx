import { cardClass, helperTextClass, sectionTitleClass } from "../constants/ui";
import { currencyFormatter } from "../state/simulation";
import LabeledInput from "./LabeledInput";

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
					min={0}
					tooltip="Tarif journalier moyen facturé hors taxes (sans TVA ni frais refacturés)."
					onChange={(value) => onTjmChange(Math.max(0, Number(value) || 0))}
				/>
				<LabeledInput
					label="Jours facturés dans l'année"
					value={daysWorked}
					min={0}
					max={365}
					tooltip="Nombre de jours réellement facturés sur l'année (hors congés, prospection, administratif)."
					onChange={(value) => onDaysWorkedChange(Math.min(365, Math.max(0, Number(value) || 0)))}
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
