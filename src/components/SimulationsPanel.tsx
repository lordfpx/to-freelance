import { cardClass, sectionTitleClass } from "../constants/ui";
import type { Simulation } from "../state/simulation";

type SimulationsPanelProps = {
	simulations: Simulation[];
	activeSimulationId: string;
	onCreate: () => void;
	onSelect: (id: string) => void;
	onRename: (id: string) => void;
	onDelete: (id: string) => void;
	onExport: () => void;
	onImportClick: () => void;
	dateFormatter: Intl.DateTimeFormat;
};

function SimulationsPanel({
	simulations,
	activeSimulationId,
	onCreate,
	onSelect,
	onRename,
	onDelete,
	onExport,
	onImportClick,
	dateFormatter,
}: SimulationsPanelProps) {
	return (
		<div className={cardClass}>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<h2 className={sectionTitleClass}>Simulations sauvegardées</h2>

				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						onClick={onExport}
						className="rounded-lg border border-slate-50/20 bg-slate-50/5 px-3 py-2 text-sm font-semibold text-slate-50/80 transition hover:border-slate-50/40 hover:text-slate-50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-0"
					>
						Exporter
					</button>
					<button
						type="button"
						onClick={onImportClick}
						className="rounded-lg border border-slate-50/20 bg-slate-50/5 px-3 py-2 text-sm font-semibold text-slate-50/80 transition hover:border-slate-50/40 hover:text-slate-50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-0"
					>
						Importer
					</button>
					<button
						type="button"
						onClick={onCreate}
						className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-0"
					>
						Nouvelle simulation
					</button>
				</div>
			</div>
			<div className="mt-4 flex flex-col gap-3">
				{simulations.map((simulation) => {
					const isActive = simulation.id === activeSimulationId;
					return (
						<div
							key={simulation.id}
							className={`rounded-xl border px-4 py-3 transition ${
								isActive
									? "border-cyan-500/70 bg-cyan-500/10"
									: "border-slate-50/10 bg-slate-50/5"
							}`}
						>
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div>
									<div className="flex items-center gap-2">
										<p
											className={`text-base font-semibold ${isActive ? "text-cyan-300" : "text-slate-50"}`}
										>
											{simulation.name}
										</p>
										{isActive && (
											<span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-200">
												active
											</span>
										)}
									</div>
									<p className="text-xs text-slate-50/60">
										Mise à jour :{" "}
										{dateFormatter.format(new Date(simulation.updatedAt))}
									</p>
								</div>
								<div className="flex flex-wrap items-center gap-2">
									{!isActive && (
										<button
											type="button"
											className="rounded-lg border border-slate-50/10 bg-slate-50/5 px-3 py-2 text-sm font-semibold text-slate-50 transition hover:border-cyan-400 hover:bg-cyan-500/10 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-0"
											onClick={() => onSelect(simulation.id)}
										>
											Ouvrir
										</button>
									)}
									<button
										type="button"
										className="rounded-lg border border-slate-50/10 bg-slate-50/5 px-3 py-2 text-sm font-semibold text-slate-50 transition hover:border-slate-50/40 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-0"
										onClick={() => onRename(simulation.id)}
									>
										Renommer
									</button>
									<button
										type="button"
										className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-100 transition hover:border-red-400 hover:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-0"
										onClick={() => onDelete(simulation.id)}
									>
										Supprimer
									</button>
								</div>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}

export default SimulationsPanel;
