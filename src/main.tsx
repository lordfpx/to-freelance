import { Provider as JotaiProvider } from "jotai";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
	throw new Error('Root element with id "root" was not found.');
}

ReactDOM.createRoot(rootElement).render(
	<React.StrictMode>
		<JotaiProvider>
			<App />
		</JotaiProvider>
	</React.StrictMode>,
);
