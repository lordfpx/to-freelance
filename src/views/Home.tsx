import { useAtom } from "jotai";
import { nanoid } from "nanoid";
import { useEffect, useMemo, useState } from "react";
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

	const annualTurnover = useAtom(annualTurnoverAtom)[0];
	const annualNetSalary = useAtom(annualNetSalaryAtom)[0];
	const annualGrossSalary = useAtom(annualGrossSalaryAtom)[0];
	const annualEmployerContrib = useAtom(annualEmployerContribAtom)[0];
	const totalPayrollCost = useAtom(totalPayrollCostAtom)[0];
	const totalDeductibles = useAtom(totalDeductiblesAtom)[0];
	const resultBeforeTax = useAtom(resultBeforeTaxAtom)[0];
	const corporateTax = useAtom(corporateTaxAtom)[0];
	const distributableResult = useAtom(distributableResultAtom)[0];
	const netDividends = useAtom(netDividendsAtom)[0];
	const netSalaryAfterWithholding = useAtom(netSalaryAfterWithholdingAtom)[0];
	const totalTakeHome = useAtom(totalTakeHomeAtom)[0];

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

	const applySimulationData = useMemo(
		() => (data: SimulationData) => {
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
		applySimulationData(activeSimulation.data);
		setHasHydrated(true);
	}, [activeSimulation, applySimulationData]);

	useEffect(() => {
		if (!hasHydrated || !activeSimulation) return;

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
		persistSimulations(simulations, activeSimulationId);
	}, [activeSimulationId, simulations]);

	const updateCharge = (id: string, key: "label" | "amount", value: string) => {
		setDeductibleCharges((prev) =>
			prev.map((item) =>
				item.id === id
					? {
							...item,
							[key]: key === "amount" ? Number(value) || 0 : value,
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

	const promptSimulationName = (defaultName: string) => {
		const name = window.prompt("Nom de la simulation", defaultName);
		return name?.trim();
	};

	const handleCreateSimulation = () => {
		const defaultName = `Simulation ${simulations.length + 1}`;
		const name = promptSimulationName(defaultName);
		if (!name) return;

		const newSimulation: Simulation = {
			id: nanoid(),
			name,
			data: currentData,
			updatedAt: Date.now(),
		};

		setSimulations((prev) => [...prev, newSimulation]);
		setActiveSimulationId(newSimulation.id);
	};

	const handleSelectSimulation = (id: string) => {
		if (id === activeSimulationId) return;
		const simulationToLoad = simulations.find((sim) => sim.id === id);
		if (!simulationToLoad) return;

		applySimulationData(simulationToLoad.data);
		setActiveSimulationId(id);
	};

	const handleRenameSimulation = (id: string) => {
		const simulationToRename = simulations.find((sim) => sim.id === id);
		if (!simulationToRename) return;

		const name = promptSimulationName(simulationToRename.name);
		if (!name || name === simulationToRename.name) return;

		setSimulations((prev) =>
			prev.map((sim) =>
				sim.id === id ? { ...sim, name, updatedAt: Date.now() } : sim,
			),
		);
	};

	const handleDeleteSimulation = (id: string) => {
		const simulationToDelete = simulations.find((sim) => sim.id === id);
		if (!simulationToDelete) return;

		const confirmed = window.confirm(
			`Supprimer "${simulationToDelete.name}" ?`,
		);
		if (!confirmed) return;

		const remaining = simulations.filter((sim) => sim.id !== id);
		if (remaining.length === 0) {
			const fallback: Simulation = {
				id: nanoid(),
				name: "Simulation 1",
				data: currentData,
				updatedAt: Date.now(),
			};
			setSimulations([fallback]);
			setActiveSimulationId(fallback.id);
			return;
		}

		const nextActiveId =
			activeSimulationId === id ? remaining[0].id : activeSimulationId;
		if (nextActiveId !== activeSimulationId) {
			const nextSimulation = remaining.find((sim) => sim.id === nextActiveId);
			if (nextSimulation) {
				applySimulationData(nextSimulation.data);
			}
		}

		setSimulations(remaining);
		setActiveSimulationId(nextActiveId);
	};

	return (
		<div className="flex flex-col gap-6">
			<SimulationsPanel
				simulations={simulations}
				activeSimulationId={activeSimulationId}
				onCreate={handleCreateSimulation}
				onSelect={handleSelectSimulation}
				onRename={handleRenameSimulation}
				onDelete={handleDeleteSimulation}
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
		</div>
	);
}

export default Home;
