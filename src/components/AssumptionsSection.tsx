import InlineDetail from "./InlineDetail";
import { cardClass, helperTextClass, sectionTitleClass } from "../constants/ui";
import {
	EMPLOYEE_CONTRIB_RATE,
	EMPLOYER_CONTRIB_RATE,
} from "../state/simulation";

type AssumptionsSectionProps = {
	corporateTaxReducedRate: number;
	corporateTaxNormalRate: number;
	corporateTaxThreshold: number;
	dividendFlatTaxRate: number;
};

function formatRate(value: number) {
	return `${(value * 100).toFixed(1)} %`;
}

function AssumptionsSection({
	corporateTaxReducedRate,
	corporateTaxNormalRate,
	corporateTaxThreshold,
	dividendFlatTaxRate,
}: AssumptionsSectionProps) {
	return (
		<div className={cardClass}>
			<div className="flex flex-col gap-3">
				<h3 className={sectionTitleClass}>Hypothèses SASU</h3>
				<InlineDetail
					label="Part salariale (net → brut)"
					value={formatRate(EMPLOYEE_CONTRIB_RATE)}
					tooltip="Taux moyen de cotisations salariales ajoutées pour passer du net au brut."
				/>
				<InlineDetail
					label="Charges patronales"
					value={formatRate(EMPLOYER_CONTRIB_RATE)}
					tooltip="Cotisations employeur calculées sur le brut (URSSAF, retraite complémentaire, etc.)."
				/>
				<InlineDetail
					label={`IS réduit (0€ → ${corporateTaxThreshold.toLocaleString("fr-FR")}€)`}
					value={formatRate(corporateTaxReducedRate)}
					tooltip="Taux d'impôt sur les sociétés applicable à la tranche de résultat fiscal jusqu'au seuil pour les PME éligibles."
				/>
				<InlineDetail
					label={`IS normal (> ${corporateTaxThreshold.toLocaleString("fr-FR")}€)`}
					value={formatRate(corporateTaxNormalRate)}
					tooltip="Taux standard de l'impôt sur les sociétés appliqué au-delà du seuil réduit."
				/>
				<InlineDetail
					label="PFU dividendes"
					value={formatRate(dividendFlatTaxRate)}
					tooltip="Prélèvement forfaitaire unique à 30 % (12,8 % IR + 17,2 % prélèvements sociaux) sur les dividendes."
				/>
				<p className={helperTextClass}>
					Taux indicatifs préremplis ; ils n&apos;intègrent pas vos exonérations
					éventuelles (ACRE, AT/MP spécifique, mutuelle…).
				</p>
			</div>
		</div>
	);
}

export default AssumptionsSection;
