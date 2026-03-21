import { cardClass, helperTextClass, sectionTitleClass } from "../constants/ui";
import { type SimulationData, currencyFormatter } from "../state/simulation";
import InfoTooltip from "./InfoTooltip";
import InlineDetail from "./InlineDetail";

type DeductibleChargesSectionProps = {
	deductibleCharges: SimulationData["deductibleCharges"];
	totalDeductibles: number;
	onAdd: () => void;
	onRemove: (id: string) => void;
	onUpdate: (id: string, key: "label" | "amount", value: string) => void;
};

function DeductibleChargesSection({
	deductibleCharges,
	totalDeductibles,
	onAdd,
	onRemove,
	onUpdate,
}: DeductibleChargesSectionProps) {
	return (
		<div className={cardClass}>
			<div className="flex flex-col gap-3">
				<div className="flex items-center justify-between gap-3">
					<div className="flex items-center gap-2">
						<h3 className={sectionTitleClass}>Charges déductibles</h3>
						<InfoTooltip content="Dépenses professionnelles qui réduisent le résultat imposable (logiciels, matériel, déplacements…)." />
					</div>
					<button
						type="button"
						onClick={onAdd}
						className="rounded-lg border border-cyan-500/60 bg-cyan-500/10 px-3 py-2 text-sm font-semibold text-cyan-100 transition hover:border-cyan-400 hover:bg-cyan-400/20 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-0"
					>
						Ajouter
					</button>
				</div>
				<div className="flex flex-col gap-3">
					{deductibleCharges.map((charge) => (
						<div
							key={charge.id}
							className="flex items-center gap-3 rounded-lg border border-slate-50/5 bg-slate-50/5 p-3"
						>
							<input
								value={charge.label}
								onChange={(event) =>
									onUpdate(charge.id, "label", event.target.value)
								}
								placeholder="Nom de la charge"
								className="w-3/4 flex-1 rounded-lg border border-slate-50/10 bg-slate-50/5 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-50/40 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
							/>
							<input
								value={charge.amount || ""}
								inputMode="decimal"
								onChange={(event) =>
									onUpdate(charge.id, "amount", event.target.value)
								}
								className="w-1/4 rounded-lg border border-slate-50/10 bg-slate-50/5 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-50/40 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
								placeholder="€"
							/>
							<button
								type="button"
								className="ml-auto rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-100 transition hover:border-red-400 hover:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-0"
								onClick={() => onRemove(charge.id)}
							>
								<span className="sr-only">Supprimer</span>&times;
							</button>
						</div>
					))}
					{deductibleCharges.length === 0 && (
						<p className={helperTextClass}>
							Ajoutez vos charges (logiciels, déplacements, matériel…).
						</p>
					)}
				</div>
				<InlineDetail
					label="Total charges"
					value={currencyFormatter.format(totalDeductibles)}
				/>
			</div>
		</div>
	);
}

export default DeductibleChargesSection;
