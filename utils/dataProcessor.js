const DataProcessor = {
    processData(dataArray) {
        if (!Array.isArray(dataArray)) {
            throw new Error('Input must be an array');
        }

        const result = {
            numbers: [],
            alphabets: [],
            specialCharacters: [],
            numericSum: 0
        };

        for (const item of dataArray) {
            const stringItem = String(item).trim();
            if (stringItem === '') continue;

            this.categorizeItem(stringItem, result);
        }

        const evenNumbers = result.numbers.filter(num => parseInt(num, 10) % 2 === 0);
        const oddNumbers = result.numbers.filter(num => parseInt(num, 10) % 2 !== 0);
        const concatString = this.createAdvancedConcatString(result.alphabets);

        return {
            evenNumbers,
            oddNumbers,
            alphabets: result.alphabets,
            specialCharacters: result.specialCharacters,
            sum: result.numericSum.toString(),
            concatString
        };
    },

    categorizeItem(item, result) {
        if (this.isNumeric(item)) {
            result.numbers.push(item);
            result.numericSum += parseInt(item, 10);
        } else if (this.isAlphabetic(item)) {
            result.alphabets.push(item.toUpperCase());
        } else if (this.hasAlphanumericMix(item)) {
            this.processComplexString(item, result);
        } else {
            result.specialCharacters.push(item);
        }
    },

    processComplexString(str, result) {
        let currentNumber = '';
        let currentAlpha = '';

        for (const char of str) {
            if (/\d/.test(char)) {
                if (currentAlpha) {
                    result.alphabets.push(currentAlpha.toUpperCase());
                    currentAlpha = '';
                }
                currentNumber += char;
            } else if (/[a-zA-Z]/.test(char)) {
                if (currentNumber) {
                    result.numbers.push(currentNumber);
                    result.numericSum += parseInt(currentNumber, 10);
                    currentNumber = '';
                }
                currentAlpha += char;
            } else {
                if (currentNumber) {
                    result.numbers.push(currentNumber);
                    result.numericSum += parseInt(currentNumber, 10);
                    currentNumber = '';
                }
                if (currentAlpha) {
                    result.alphabets.push(currentAlpha.toUpperCase());
                    currentAlpha = '';
                }
                result.specialCharacters.push(char);
            }
        }

        if (currentNumber) {
            result.numbers.push(currentNumber);
            result.numericSum += parseInt(currentNumber, 10);
        }
        if (currentAlpha) {
            result.alphabets.push(currentAlpha.toUpperCase());
        }
    },

    createAdvancedConcatString(alphabets) {
        if (alphabets.length === 0) return '';

        const allChars = alphabets.join('').split('');
        const reversedChars = allChars.reverse();
        
        return reversedChars.map((char, index) => {
            return index % 2 === 0 ? char.toUpperCase() : char.toLowerCase();
        }).join('');
    },

    isNumeric(str) {
        return /^\d+$/.test(str) && str.length > 0;
    },

    isAlphabetic(str) {
        return /^[a-zA-Z]+$/.test(str) && str.length > 0;
    },

    hasAlphanumericMix(str) {
        const hasDigit = /\d/.test(str);
        const hasAlpha = /[a-zA-Z]/.test(str);
        const hasSpecial = /[^a-zA-Z0-9]/.test(str);
        return hasDigit || hasAlpha || hasSpecial;
    }
};

module.exports = DataProcessor;
