import * as Tooltip from "@radix-ui/react-tooltip";
import Home from "./views/Home";

function App() {
	return (
		<Tooltip.Provider delayDuration={120} skipDelayDuration={0}>
			<div className="mx-auto mb-4 min-h-screen max-w-5xl px-4 py-6">
				<div className="flex flex-wrap items-center justify-between gap-3 mb-5">
					<div>
						<h1 className="text-4xl font-semibold text-slate-50">
							Simulateur de revenus en SASU
						</h1>
						<p className="text-sm text-slate-50/70">
							TJM → rémunération + dividendes (France, président assimilé
							salarié)
						</p>
					</div>
				</div>

				<Home />
			</div>
		</Tooltip.Provider>
	);
}

export default App;
