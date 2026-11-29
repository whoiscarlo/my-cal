import App from './app';
import { render } from 'solid-js/web';
import './index.css';
/* @refresh reload */

const root = document.getElementById('root');

if (!root) {
	throw new Error('Root element #root not found in index.html');
}

render(() => <App />, root);
