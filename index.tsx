/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

document.addEventListener('DOMContentLoaded', () => {
    const initialValueInput = document.getElementById('initialValue') as HTMLInputElement;
    const changeValueInput = document.getElementById('changeValue') as HTMLInputElement;
    const percentageChangeInput = document.getElementById('percentageChange') as HTMLInputElement;
    const finalValueInput = document.getElementById('finalValue') as HTMLInputElement;
    const resetButton = document.getElementById('resetButton') as HTMLButtonElement;

    const inputs = [initialValueInput, changeValueInput, percentageChangeInput, finalValueInput];
    let lastModified: HTMLInputElement[] = [];

    // Helper to safely parse a numeric value from an input element.
    const getNumericValue = (input: HTMLInputElement): number | null => {
        const value = parseFloat(input.value);
        return isFinite(value) ? value : null;
    };

    const calculate = () => {
        const values = {
            initial: getNumericValue(initialValueInput),
            change: getNumericValue(changeValueInput),
            percentage: getNumericValue(percentageChangeInput),
            final: getNumericValue(finalValueInput),
        };

        const filledCount = Object.values(values).filter(v => v !== null).length;

        if (filledCount < 2) {
            return;
        }

        let { initial, change, percentage, final } = values;

        // Given Initial & Change => Calculate Percentage, Final
        if (initial !== null && change !== null) {
            final = initial + change;
            percentage = initial !== 0 ? (change / initial) * 100 : Infinity;
            percentageChangeInput.value = formatNumber(percentage);
            finalValueInput.value = formatNumber(final);
        }
        // Given Initial & Percentage => Calculate Change, Final
        else if (initial !== null && percentage !== null) {
            change = initial * (percentage / 100);
            final = initial + change;
            changeValueInput.value = formatNumber(change);
            finalValueInput.value = formatNumber(final);
        }
        // Given Initial & Final => Calculate Change, Percentage
        else if (initial !== null && final !== null) {
            change = final - initial;
            percentage = initial !== 0 ? (change / initial) * 100 : Infinity;
            changeValueInput.value = formatNumber(change);
            percentageChangeInput.value = formatNumber(percentage);
        }
        // Given Change & Percentage => Calculate Initial, Final
        else if (change !== null && percentage !== null) {
            if (percentage !== 0) {
              initial = change / (percentage / 100);
              final = initial + change;
              initialValueInput.value = formatNumber(initial);
              finalValueInput.value = formatNumber(final);
            }
        }
        // Given Change & Final => Calculate Initial, Percentage
        else if (change !== null && final !== null) {
            initial = final - change;
            percentage = initial !== 0 ? (change / initial) * 100 : Infinity;
            initialValueInput.value = formatNumber(initial);
            percentageChangeInput.value = formatNumber(percentage);
        }
        // Given Percentage & Final => Calculate Initial, Change
        else if (percentage !== null && final !== null) {
            if (1 + (percentage / 100) !== 0) {
              initial = final / (1 + (percentage / 100));
              change = final - initial;
              initialValueInput.value = formatNumber(initial);
              changeValueInput.value = formatNumber(change);
            }
        }
    };

    const formatNumber = (num: number | null): string => {
        if (num === null || !isFinite(num)) {
            return '';
        }
        // Round to avoid floating point issues and remove trailing zeros
        return String(parseFloat(num.toFixed(10)));
    };

    const reset = () => {
        inputs.forEach(input => {
            input.value = '';
        });
        lastModified = [];
    };

    const handleInput = (event: Event) => {
        const currentInput = event.target as HTMLInputElement;

        // Update the list of user-modified inputs.
        // 1. Remove the current input from the list to move it to the front.
        lastModified = lastModified.filter(input => input !== currentInput);
    
        // 2. Add it back to the front.
        lastModified.unshift(currentInput);
    
        // 3. Filter out any inputs that are now empty or invalid.
        lastModified = lastModified.filter(input => getNumericValue(input) !== null);
    
        // Check how many fields are currently filled with valid numbers.
        const filledInputs = inputs.filter(i => getNumericValue(i) !== null);
    
        // If there are more than two filled fields, it's ambiguous.
        // We resolve this by clearing fields that were not the last two edited by the user.
        if (filledInputs.length > 2) {
            // The inputs to keep are the two most recent in our history.
            const inputsToKeep = lastModified.slice(0, 2);
    
            inputs.forEach(input => {
                // Clear any input that isn't one of the two we've decided to keep.
                if (!inputsToKeep.includes(input)) {
                    input.value = '';
                }
            });
        }
        
        // Now, with a clean state of at most two inputs, run the calculation.
        calculate();
    };

    inputs.forEach(input => {
        input.addEventListener('input', handleInput);
    });

    resetButton.addEventListener('click', reset);
});