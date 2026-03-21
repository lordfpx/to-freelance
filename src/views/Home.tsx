import { useAtom, useAtomValue } from "jotai";
import { nanoid } from "nanoid";
import { type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ActivityInputs from "../components/ActivityInputs";
import AssumptionsSection from "../components/AssumptionsSection";
import DeductibleChargesSection from "../components/DeductibleChargesSection";
import ResultsSection from "../components/ResultsSection";
import SalaryInputs from "../components/SalaryInputs";
import SimulationsPanel from "../components/SimulationsPanel";
import {
	ACTIVE_SIMULATION_KEY,
	DEFAULT_SIMULATION_DATA,
	SIMULATIONS_KEY,
	type Simulation,
	type SimulationData,
	annualEmployerContribAtom,
	annualGrossSalaryAtom,
	annualNetSalaryAtom,
	annualTurnoverAtom,
	corporateTaxAtom,
	corporateTaxNormalRateAtom,
	corporateTaxReducedRateAtom,
	corporateTaxThresholdAtom,
	daysWorkedAtom,
	deductibleChargesAtom,
	distributableResultAtom,
	dividendFlatTaxRateAtom,
	monthlyIncomeTaxRateAtom,
	monthlyNetSalaryAtom,
	netDividendsAtom,
	netSalaryAfterWithholdingAtom,
	parseLocaleDecimal,
	resultBeforeTaxAtom,
	tjmAtom,
	totalDeductiblesAtom,
	totalPayrollCostAtom,
	totalTakeHomeAtom,
} from "../state/simulation";

function areSimulationDataEqual(a: SimulationData, b: SimulationData) {
	if (
		a.tjm !== b.tjm ||
		a.daysWorked !== b.daysWorked ||
		a.monthlyNetSalary !== b.monthlyNetSalary ||
		a.monthlyIncomeTaxRate !== b.monthlyIncomeTaxRate ||
		a.corporateTaxReducedRate !== b.corporateTaxReducedRate ||
		a.corporateTaxNormalRate !== b.corporateTaxNormalRate ||
		a.corporateTaxThreshold !== b.corporateTaxThreshold ||
		a.dividendFlatTaxRate !== b.dividendFlatTaxRate ||
		a.deductibleCharges.length !== b.deductibleCharges.length
	) {
		return false;
	}

	return a.deductibleCharges.every((charge, index) => {
		const other = b.deductibleCharges[index];
		return (
			other &&
			other.id === charge.id &&
			other.label === charge.label &&
			other.amount === charge.amount
		);
	});
}

function withDefaultSimulationData(
	data?: Partial<SimulationData>,
): SimulationData {
	if (!data) return DEFAULT_SIMULATION_DATA;
	return {
		tjm: data.tjm ?? DEFAULT_SIMULATION_DATA.tjm,
		daysWorked: data.daysWorked ?? DEFAULT_SIMULATION_DATA.daysWorked,
		monthlyNetSalary:
			data.monthlyNetSalary ?? DEFAULT_SIMULATION_DATA.monthlyNetSalary,
		monthlyIncomeTaxRate:
			data.monthlyIncomeTaxRate ?? DEFAULT_SIMULATION_DATA.monthlyIncomeTaxRate,
		deductibleCharges: data.deductibleCharges?.length
			? data.deductibleCharges
			: DEFAULT_SIMULATION_DATA.deductibleCharges,
		corporateTaxReducedRate:
			data.corporateTaxReducedRate ??
			DEFAULT_SIMULATION_DATA.corporateTaxReducedRate,
		corporateTaxNormalRate:
			data.corporateTaxNormalRate ??
			DEFAULT_SIMULATION_DATA.corporateTaxNormalRate,
		corporateTaxThreshold:
			data.corporateTaxThreshold ??
			DEFAULT_SIMULATION_DATA.corporateTaxThreshold,
		dividendFlatTaxRate:
			data.dividendFlatTaxRate ?? DEFAULT_SIMULATION_DATA.dividendFlatTaxRate,
	};
}

function readSimulationsFromStorage(): {
	simulations: Simulation[];
	activeId?: string;
} {
	if (typeof window === "undefined") return { simulations: [] };

	const raw = localStorage.getItem(SIMULATIONS_KEY);
	const activeId = localStorage.getItem(ACTIVE_SIMULATION_KEY) || undefined;

	if (!raw) return { simulations: [], activeId };

	try {
		const parsed = JSON.parse(raw) as Simulation[];
		if (Array.isArray(parsed)) {
			const normalized = parsed.map((sim) => ({
				...sim,
				data: withDefaultSimulationData(sim.data),
			}));
			return { simulations: normalized, activeId };
		}
	} catch (error) {
		console.error("Impossible de lire les simulations sauvegardées", error);
	}

	return { simulations: [], activeId };
}

function persistSimulations(simulations: Simulation[], activeId: string) {
	if (typeof window === "undefined") return;
	localStorage.setItem(SIMULATIONS_KEY, JSON.stringify(simulations));
	localStorage.setItem(ACTIVE_SIMULATION_KEY, activeId);
}

type DialogState =
	| { type: "create"; inputValue: string }
	| { type: "rename"; id: string; inputValue: string }
	| { type: "delete"; id: string; name: string }
	| { type: "import"; simulations: Simulation[] }
	| null;

function Home() {
	const [tjm, setTjm] = useAtom(tjmAtom);
	const [daysWorked, setDaysWorked] = useAtom(daysWorkedAtom);
	const [monthlyNetSalary, setMonthlyNetSalary] = useAtom(monthlyNetSalaryAtom);
	const [monthlyTaxRate, setMonthlyTaxRate] = useAtom(monthlyIncomeTaxRateAtom);
	const [deductibleCharges, setDeductibleCharges] = useAtom(
		deductibleChargesAtom,
	);
	const [corporateTaxReducedRate, setCorporateTaxReducedRate] = useAtom(
		corporateTaxReducedRateAtom,
	);
	const [corporateTaxNormalRate, setCorporateTaxNormalRate] = useAtom(
		corporateTaxNormalRateAtom,
	);
	const [corporateTaxThreshold, setCorporateTaxThreshold] = useAtom(
		corporateTaxThresholdAtom,
	);
	const [dividendFlatTaxRate, setDividendFlatTaxRate] = useAtom(
		dividendFlatTaxRateAtom,
	);

	const annualTurnover = useAtomValue(annualTurnoverAtom);
	const annualNetSalary = useAtomValue(annualNetSalaryAtom);
	const annualGrossSalary = useAtomValue(annualGrossSalaryAtom);
	const annualEmployerContrib = useAtomValue(annualEmployerContribAtom);
	const totalPayrollCost = useAtomValue(totalPayrollCostAtom);
	const totalDeductibles = useAtomValue(totalDeductiblesAtom);
	const resultBeforeTax = useAtomValue(resultBeforeTaxAtom);
	const corporateTax = useAtomValue(corporateTaxAtom);
	const distributableResult = useAtomValue(distributableResultAtom);
	const netDividends = useAtomValue(netDividendsAtom);
	const netSalaryAfterWithholding = useAtomValue(netSalaryAfterWithholdingAtom);
	const totalTakeHome = useAtomValue(totalTakeHomeAtom);

	const currentData = useMemo(
		() => ({
			tjm,
			daysWorked,
			monthlyNetSalary,
			monthlyIncomeTaxRate: monthlyTaxRate,
			deductibleCharges,
			corporateTaxReducedRate,
			corporateTaxNormalRate,
			corporateTaxThreshold,
			dividendFlatTaxRate,
		}),
		[
			corporateTaxNormalRate,
			corporateTaxReducedRate,
			corporateTaxThreshold,
			daysWorked,
			deductibleCharges,
			dividendFlatTaxRate,
			monthlyNetSalary,
			monthlyTaxRate,
			tjm,
		],
	);

	const [initialSimulationState] = useState(() => {
		const { simulations: storedSimulations, activeId } =
			readSimulationsFromStorage();
		const fallbackData = withDefaultSimulationData(currentData);
		const simulations =
			storedSimulations.length > 0
				? storedSimulations
				: [
						{
							id: nanoid(),
							name: "Simulation 1",
							data: fallbackData,
							updatedAt: Date.now(),
						},
					];
		const activeSimulationId =
			(activeId && simulations.find((sim) => sim.id === activeId)?.id) ||
			simulations[0].id;

		return { simulations, activeSimulationId };
	});

	const [simulations, setSimulations] = useState<Simulation[]>(
		initialSimulationState.simulations,
	);
	const [activeSimulationId, setActiveSimulationId] = useState<string>(
		initialSimulationState.activeSimulationId,
	);
	const [hasHydrated, setHasHydrated] = useState(false);
	const [dialog, setDialog] = useState<DialogState>(null);
	const importInputRef = useRef<HTMLInputElement>(null);
	// Prevents Effect 2 (sync) from running with stale currentData in the same
	// effects batch as Effect 1 (hydration), which would overwrite the freshly
	// loaded simulation data with the previous atoms values.
	const skipNextSyncRef = useRef(false);

	const activeSimulation = simulations.find(
		(sim) => sim.id === activeSimulationId,
	);

	const dateFormatter = useMemo(
		() =>
			new Intl.DateTimeFormat("fr-FR", {
				dateStyle: "short",
				timeStyle: "short",
			}),
		[],
	);

	const applySimulationData = useCallback(
		(data: SimulationData) => {
			const normalized = withDefaultSimulationData(data);
			setTjm(normalized.tjm);
			setDaysWorked(normalized.daysWorked);
			setMonthlyNetSalary(normalized.monthlyNetSalary);
			setMonthlyTaxRate(normalized.monthlyIncomeTaxRate);
			setDeductibleCharges(normalized.deductibleCharges);
			setCorporateTaxReducedRate(normalized.corporateTaxReducedRate);
			setCorporateTaxNormalRate(normalized.corporateTaxNormalRate);
			setCorporateTaxThreshold(normalized.corporateTaxThreshold);
			setDividendFlatTaxRate(normalized.dividendFlatTaxRate);
		},
		[
			setCorporateTaxNormalRate,
			setCorporateTaxReducedRate,
			setCorporateTaxThreshold,
			setDaysWorked,
			setDeductibleCharges,
			setDividendFlatTaxRate,
			setMonthlyNetSalary,
			setMonthlyTaxRate,
			setTjm,
		],
	);

	useEffect(() => {
		if (!activeSimulation) return;
		skipNextSyncRef.current = true;
		applySimulationData(activeSimulation.data);
		setHasHydrated(true);
	}, [activeSimulation, applySimulationData]);

	useEffect(() => {
		if (!hasHydrated || !activeSimulation) return;
		if (skipNextSyncRef.current) {
			skipNextSyncRef.current = false;
			return;
		}

		setSimulations((previous) => {
			const index = previous.findIndex((sim) => sim.id === activeSimulationId);
			if (index === -1) return previous;

			const existing = previous[index];
			if (areSimulationDataEqual(existing.data, currentData)) {
				return previous;
			}

			const updatedSimulation: Simulation = {
				...existing,
				data: currentData,
				updatedAt: Date.now(),
			};

			const nextSimulations = [...previous];
			nextSimulations[index] = updatedSimulation;
			return nextSimulations;
		});
	}, [activeSimulation, activeSimulationId, currentData, hasHydrated]);

	useEffect(() => {
		const timer = setTimeout(() => {
			persistSimulations(simulations, activeSimulationId);
		}, 500);
		return () => clearTimeout(timer);
	}, [activeSimulationId, simulations]);

	const updateCharge = (id: string, key: "label" | "amount", value: string) => {
		setDeductibleCharges((prev) =>
			prev.map((item) =>
				item.id === id
					? {
							...item,
							[key]: key === "amount" ? parseLocaleDecimal(value) || 0 : value,
						}
					: item,
			),
		);
	};

	const addCharge = () => {
		setDeductibleCharges((prev) => [
			...prev,
			{ id: nanoid(), label: "Nouvelle charge", amount: 0 },
		]);
	};

	const removeCharge = (id: string) => {
		setDeductibleCharges((prev) => prev.filter((item) => item.id !== id));
	};

	const handleCreateSimulation = () => {
		setDialog({ type: "create", inputValue: `Simulation ${simulations.length + 1}` });
	};

	const handleSelectSimulation = (id: string) => {
		if (id === activeSimulationId) return;
		setActiveSimulationId(id);
	};

	const handleRenameSimulation = (id: string) => {
		const sim = simulations.find((s) => s.id === id);
		if (!sim) return;
		setDialog({ type: "rename", id, inputValue: sim.name });
	};

	const handleDeleteSimulation = (id: string) => {
		const sim = simulations.find((s) => s.id === id);
		if (!sim) return;
		setDialog({ type: "delete", id, name: sim.name });
	};

	const handleExport = () => {
		const payload = {
			version: 1,
			exportedAt: Date.now(),
			simulations,
		};
		const blob = new Blob([JSON.stringify(payload, null, 2)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `simulations-sasu-${new Date().toISOString().slice(0, 10)}.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	const handleImportFileChange = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = (event) => {
			try {
				const raw = JSON.parse(event.target?.result as string);
				let parsed: unknown[];
				if (Array.isArray(raw)) {
					parsed = raw;
				} else if (
					raw &&
					typeof raw === "object" &&
					Array.isArray((raw as Record<string, unknown>).simulations)
				) {
					parsed = (raw as Record<string, unknown>).simulations as unknown[];
				} else {
					return;
				}
				const normalized = (parsed as Simulation[])
					.filter(
						(sim) =>
							sim &&
							typeof sim === "object" &&
							typeof sim.id === "string" &&
							typeof sim.name === "string" &&
							sim.data &&
							typeof sim.data === "object",
					)
					.map((sim) => ({
						...sim,
						data: withDefaultSimulationData(sim.data),
						updatedAt:
							typeof sim.updatedAt === "number" ? sim.updatedAt : Date.now(),
					}));
				if (normalized.length === 0) return;
				setDialog({ type: "import", simulations: normalized });
			} catch {
				// fichier JSON invalide
			}
		};
		reader.readAsText(file);
		e.target.value = "";
	};

	const handleDialogSubmit = () => {
		if (!dialog) return;
		if (dialog.type === "create") {
			const name = dialog.inputValue.trim();
			if (!name) { setDialog(null); return; }
			const newSimulation: Simulation = {
				id: nanoid(),
				name,
				data: currentData,
				updatedAt: Date.now(),
			};
			setSimulations((prev) => [...prev, newSimulation]);
			setActiveSimulationId(newSimulation.id);
		} else if (dialog.type === "rename") {
			const name = dialog.inputValue.trim();
			if (!name) { setDialog(null); return; }
			setSimulations((prev) =>
				prev.map((sim) =>
					sim.id === dialog.id ? { ...sim, name, updatedAt: Date.now() } : sim,
				),
			);
		} else if (dialog.type === "delete") {
			const remaining = simulations.filter((sim) => sim.id !== dialog.id);
			if (remaining.length === 0) {
				const fallback: Simulation = {
					id: nanoid(),
					name: "Simulation 1",
					data: currentData,
					updatedAt: Date.now(),
				};
				setSimulations([fallback]);
				setActiveSimulationId(fallback.id);
			} else {
				const nextActiveId =
					activeSimulationId === dialog.id ? remaining[0].id : activeSimulationId;
				setSimulations(remaining);
				setActiveSimulationId(nextActiveId);
			}
		}
		setDialog(null);
	};

	const renderDialog = () => {
		if (!dialog) return null;
		if (dialog.type === "delete") {
			const d = dialog;
			return (
				<dialog
					open
					className="fixed inset-0 z-50 m-0 flex h-full w-full items-center justify-center border-0 bg-black/60 p-4"
				>
					<div className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
						<p className="text-slate-50">
							Supprimer{" "}
							<strong className="text-white">"{d.name}"</strong>{" "}?
						</p>
						<p className="mt-1 text-sm text-slate-50/60">Cette action est irréversible.</p>
						<div className="mt-5 flex justify-end gap-3">
							<button
								type="button"
								onClick={() => setDialog(null)}
								className="rounded-lg border border-slate-50/20 px-4 py-2 text-sm text-slate-50/70 transition hover:border-slate-50/40 hover:text-slate-50"
							>
								Annuler
							</button>
							<button
								type="button"
								onClick={handleDialogSubmit}
								className="rounded-lg border border-red-500/60 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-100 transition hover:border-red-400 hover:bg-red-500/20"
							>
								Supprimer
							</button>
						</div>
					</div>
				</dialog>
			);
		}
		if (dialog.type === "import") {
			const d = dialog;
			const count = d.simulations.length;
			const handleReplace = () => {
				setSimulations(d.simulations);
				setActiveSimulationId(d.simulations[0].id);
				setDialog(null);
			};
			const handleMerge = () => {
				const withNewIds = d.simulations.map((sim) => ({
					...sim,
					id: nanoid(),
				}));
				setSimulations((prev) => [...prev, ...withNewIds]);
				setActiveSimulationId(withNewIds[0].id);
				setDialog(null);
			};
			return (
				<dialog
					open
					className="fixed inset-0 z-50 m-0 flex h-full w-full items-center justify-center border-0 bg-black/60 p-4"
				>
					<div className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
						<p className="font-semibold text-slate-50">
							Importer {count} simulation{count > 1 ? "s" : ""}
						</p>
						<p className="mt-1 text-sm text-slate-50/60">
							Remplacez toutes vos simulations actuelles ou fusionnez-les avec les données importées.
						</p>
						<div className="mt-5 flex justify-end gap-3">
							<button
								type="button"
								onClick={() => setDialog(null)}
								className="rounded-lg border border-slate-50/20 px-4 py-2 text-sm text-slate-50/70 transition hover:border-slate-50/40 hover:text-slate-50"
							>
								Annuler
							</button>
							<button
								type="button"
								onClick={handleMerge}
								className="rounded-lg border border-slate-50/20 bg-slate-50/5 px-4 py-2 text-sm font-semibold text-slate-50 transition hover:border-slate-50/40 hover:bg-slate-50/10"
							>
								Fusionner
							</button>
							<button
								type="button"
								onClick={handleReplace}
								className="rounded-lg border border-cyan-500/60 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:border-cyan-400 hover:bg-cyan-400/20"
							>
								Remplacer
							</button>
						</div>
					</div>
				</dialog>
			);
		}
		const d = dialog;
		return (
			<dialog
				open
				className="fixed inset-0 z-50 m-0 flex h-full w-full items-center justify-center border-0 bg-black/60 p-4"
			>
				<div className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
					<p className="font-semibold text-slate-50">
						{d.type === "create" ? "Nouvelle simulation" : "Renommer la simulation"}
					</p>
					<input
						type="text"
						value={d.inputValue}
						onChange={(e) =>
							setDialog({ ...d, inputValue: e.target.value } as DialogState)
						}
						onKeyDown={(e) => {
							if (e.key === "Enter") handleDialogSubmit();
							if (e.key === "Escape") setDialog(null);
						}}
						className="mt-3 w-full rounded-lg border border-slate-50/10 bg-slate-50/5 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
					/>
					<div className="mt-5 flex justify-end gap-3">
						<button
							type="button"
							onClick={() => setDialog(null)}
							className="rounded-lg border border-slate-50/20 px-4 py-2 text-sm text-slate-50/70 transition hover:border-slate-50/40 hover:text-slate-50"
						>
							Annuler
						</button>
						<button
							type="button"
							onClick={handleDialogSubmit}
							className="rounded-lg border border-cyan-500/60 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:border-cyan-400 hover:bg-cyan-400/20"
						>
							Confirmer
						</button>
					</div>
				</div>
			</dialog>
		);
	};

	return (
		<div className="flex flex-col gap-6">
			<input
				ref={importInputRef}
				type="file"
				accept=".json,application/json"
				className="hidden"
				onChange={handleImportFileChange}
			/>
			<SimulationsPanel
				simulations={simulations}
				activeSimulationId={activeSimulationId}
				onCreate={handleCreateSimulation}
				onSelect={handleSelectSimulation}
				onRename={handleRenameSimulation}
				onDelete={handleDeleteSimulation}
				onExport={handleExport}
				onImportClick={() => importInputRef.current?.click()}
				dateFormatter={dateFormatter}
			/>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
				<ActivityInputs
					tjm={tjm}
					daysWorked={daysWorked}
					annualTurnover={annualTurnover}
					onTjmChange={(value) => setTjm(value)}
					onDaysWorkedChange={(value) => setDaysWorked(value)}
				/>

				<SalaryInputs
					monthlyNetSalary={monthlyNetSalary}
					monthlyTaxRate={monthlyTaxRate}
					annualNetSalary={annualNetSalary}
					annualGrossSalary={annualGrossSalary}
					annualEmployerContrib={annualEmployerContrib}
					totalPayrollCost={totalPayrollCost}
					netSalaryAfterWithholding={netSalaryAfterWithholding}
					onMonthlyNetSalaryChange={(value) => setMonthlyNetSalary(value)}
					onMonthlyTaxRateChange={(value) => setMonthlyTaxRate(value)}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
				<DeductibleChargesSection
					deductibleCharges={deductibleCharges}
					totalDeductibles={totalDeductibles}
					onAdd={addCharge}
					onRemove={removeCharge}
					onUpdate={updateCharge}
				/>

				<AssumptionsSection
					corporateTaxReducedRate={corporateTaxReducedRate}
					corporateTaxNormalRate={corporateTaxNormalRate}
					corporateTaxThreshold={corporateTaxThreshold}
					dividendFlatTaxRate={dividendFlatTaxRate}
				/>
			</div>

			<ResultsSection
				resultBeforeTax={resultBeforeTax}
				corporateTax={corporateTax}
				distributableResult={distributableResult}
				netDividends={netDividends}
				totalTakeHome={totalTakeHome}
			/>
			{renderDialog()}
		</div>
	);
}

export default Home;
