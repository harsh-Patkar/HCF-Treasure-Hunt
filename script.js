class HCFTreasureHunt {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.currentNumbers = { a: 12, b: 18 };
        this.currentHCF = 6;
        this.islandsExplored = 0;
        this.maxLevel = 10;
        
        this.initializeGame();
    }

    initializeGame() {
        this.bindEvents();
        this.updateDisplay();
        this.setupInteractiveTutorial();
        this.tutorialRevealed = new Set();
        this.gameRevealed = new Set();
    }

    bindEvents() {
        document.getElementById('start-game').addEventListener('click', () => this.startGame());
        document.getElementById('submit-answer').addEventListener('click', () => this.checkAnswer());
        document.getElementById('show-hint').addEventListener('click', () => this.showHint());
        document.getElementById('play-again').addEventListener('click', () => this.resetGame());
        
        document.getElementById('answer-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.checkAnswer();
            }
        });
    }

    setupInteractiveTutorial() {
        // Set up clickable locks in tutorial
        const locks = document.querySelectorAll('.lock.clickable');
        locks.forEach(lock => {
            lock.addEventListener('click', () => this.testTutorialKey(lock));
        });
    }

    testTutorialKey(lock) {
        const key = parseInt(lock.dataset.key);
        const chest = parseInt(lock.dataset.chest);
        
        // Test if key works (divides evenly)
        if (chest % key === 0) {
            lock.textContent = `🔑${key}`;
            lock.classList.remove('clickable');
            lock.classList.add('revealed');
            this.tutorialRevealed.add(key);
        } else {
            lock.textContent = `❌`;
            lock.classList.remove('clickable');
            lock.style.background = 'rgba(220, 53, 69, 0.3)';
        }
        
        // Check for golden keys
        this.checkTutorialGoldenKeys();
    }

    checkTutorialGoldenKeys() {
        const factors12 = [1, 2, 3, 4, 6, 12];
        const factors18 = [1, 2, 3, 6, 9, 18];
        
        const revealed12 = factors12.filter(f => this.tutorialRevealed.has(f));
        const revealed18 = factors18.filter(f => this.tutorialRevealed.has(f));
        
        const goldenKeys = revealed12.filter(f => revealed18.includes(f));
        
        if (goldenKeys.length > 0) {
            // Highlight golden keys
            document.querySelectorAll('.lock.revealed').forEach(lock => {
                const key = parseInt(lock.dataset.key);
                if (goldenKeys.includes(key)) {
                    lock.classList.add('golden');
                }
            });
            
            // Show discovery message
            const goldenDisplay = document.getElementById('golden-keys');
            const goldenList = document.getElementById('golden-list');
            goldenList.textContent = goldenKeys.join(', ');
            goldenDisplay.classList.remove('hidden');
            
            // Update discovery text
            document.getElementById('key-discovery-text').textContent = 
                `Arrr! You found the golden keys! The biggest one (${Math.max(...goldenKeys)}) is the HCF!`;
        }
    }



    startGame() {
        document.getElementById('tutorial').classList.add('hidden');
        document.getElementById('game-area').classList.remove('hidden');
        this.generateNewIsland();
    }

    generateNewIsland() {
        // Generate appropriate numbers based on level
        const ranges = [
            { min: 6, max: 20 },   // Level 1-2: Easy
            { min: 8, max: 24 },   // Level 3-4: Medium
            { min: 12, max: 36 },  // Level 5-6: Medium-Hard
            { min: 15, max: 45 },  // Level 7-8: Hard
            { min: 20, max: 60 }   // Level 9-10: Very Hard
        ];
        
        const rangeIndex = Math.min(Math.floor((this.level - 1) / 2), ranges.length - 1);
        const range = ranges[rangeIndex];
        
        do {
            this.currentNumbers.a = this.getRandomNumber(range.min, range.max);
            this.currentNumbers.b = this.getRandomNumber(range.min, range.max);
            this.currentHCF = this.calculateHCF(this.currentNumbers.a, this.currentNumbers.b);
        } while (this.currentNumbers.a === this.currentNumbers.b || this.currentHCF === 1);
        
        this.updateGameDisplay();
        this.createInteractiveVault();
        this.clearFeedback();
        document.getElementById('answer-input').value = '';
        document.getElementById('hint-text').classList.add('hidden');
    }

    getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    calculateHCF(a, b) {
        while (b !== 0) {
            let temp = b;
            b = a % b;
            a = temp;
        }
        return a;
    }

    getFactors(number) {
        const factors = [];
        for (let i = 1; i <= number; i++) {
            if (number % i === 0) {
                factors.push(i);
            }
        }
        return factors;
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
    }

    updateGameDisplay() {
        document.getElementById('number1').textContent = this.currentNumbers.a;
        document.getElementById('number2').textContent = this.currentNumbers.b;
        document.getElementById('island-title').textContent = `🏝️ Treasure Island #${this.level}`;
        
        const descriptions = [
            "Two ancient scrolls contain these numbers. Find their HCF to unlock the treasure!",
            "The pirate captain's map shows these numbers. What's their highest common factor?",
            "These numbers guard the treasure chest. Find their HCF to open it!",
            "The lighthouse keeper left these clues. Calculate their HCF to find the gold!",
            "Two treasure maps overlap at their HCF. Can you find where they meet?"
        ];
        
        const randomDesc = descriptions[Math.floor(Math.random() * descriptions.length)];
        document.getElementById('island-description').textContent = randomDesc;
    }

    createInteractiveVault() {
        // Update vault chest numbers
        document.getElementById('vault-num1').textContent = this.currentNumbers.a;
        document.getElementById('vault-num2').textContent = this.currentNumbers.b;
        
        // Create interactive key testers
        this.createKeyTester('keys-1', this.currentNumbers.a);
        this.createKeyTester('keys-2', this.currentNumbers.b);
        
        // Reset game revealed set
        this.gameRevealed = new Set();
        
        // Update map display
        document.getElementById('map-display').innerHTML = 
            '<p>Click the keys above to test them! Find keys that open BOTH treasure chests!</p>';
        document.getElementById('shared-keys').classList.add('hidden');
    }

    createKeyTester(containerId, number) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        
        const factors = this.getFactors(number);
        
        // Create key slots for potential factors (1 to number)
        for (let i = 1; i <= number; i++) {
            const slot = document.createElement('div');
            slot.className = 'key-slot';
            slot.textContent = i;
            slot.dataset.key = i;
            slot.dataset.number = number;
            
            slot.addEventListener('click', () => this.testVaultKey(slot));
            
            container.appendChild(slot);
        }
    }

    testVaultKey(slot) {
        if (slot.classList.contains('tested')) return;
        
        const key = parseInt(slot.dataset.key);
        const number = parseInt(slot.dataset.number);
        
        slot.classList.add('tested');
        
        // Test if key works (is a factor)
        if (number % key === 0) {
            slot.classList.add('working');
            slot.title = `${number} ÷ ${key} = ${number / key} ✓`;
            this.gameRevealed.add(key);
        } else {
            slot.style.background = '#dc3545';
            slot.style.color = 'white';
            slot.title = `${number} ÷ ${key} = ${(number / key).toFixed(2)} ✗`;
        }
        
        // Check for shared keys
        this.checkVaultSharedKeys();
    }

    checkVaultSharedKeys() {
        const factors1 = [];
        const factors2 = [];
        
        // Get all working keys for each chest
        document.querySelectorAll('#keys-1 .key-slot.working').forEach(slot => {
            factors1.push(parseInt(slot.dataset.key));
        });
        
        document.querySelectorAll('#keys-2 .key-slot.working').forEach(slot => {
            factors2.push(parseInt(slot.dataset.key));
        });
        
        // Find shared keys
        const sharedKeys = factors1.filter(k => factors2.includes(k));
        
        if (sharedKeys.length > 0) {
            // Highlight shared keys
            document.querySelectorAll('.key-slot.working').forEach(slot => {
                const key = parseInt(slot.dataset.key);
                if (sharedKeys.includes(key)) {
                    slot.classList.add('shared');
                }
            });
            
            // Show shared keys
            const sharedDiv = document.getElementById('shared-keys');
            const sharedList = document.getElementById('shared-list');
            sharedList.textContent = sharedKeys.sort((a, b) => a - b).join(', ');
            sharedDiv.classList.remove('hidden');
            
            // Update map display
            document.getElementById('map-display').innerHTML = 
                `<p>🎉 Excellent treasure hunting! You found ${sharedKeys.length} shared key${sharedKeys.length > 1 ? 's' : ''}!</p>
                 <p>The biggest shared key (${Math.max(...sharedKeys)}) is your HCF treasure!</p>`;
        }
    }

    createFactorWork(containerId, number) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        
        const factors = this.getFactors(number);
        
        // Show division process
        const divisionTitle = document.createElement('p');
        divisionTitle.innerHTML = `<strong>Testing which numbers divide ${number} evenly:</strong>`;
        divisionTitle.style.marginBottom = '15px';
        container.appendChild(divisionTitle);
        
        for (let i = 1; i <= number; i++) {
            const line = document.createElement('div');
            line.className = 'division-line';
            
            const remainder = number % i;
            const quotient = Math.floor(number / i);
            
            if (remainder === 0) {
                line.classList.add('factor');
                line.innerHTML = `
                    <span>${number} ÷ ${i} = ${quotient}</span>
                    <span style="color: #28a745; font-weight: bold;">✓ Factor!</span>
                `;
            } else {
                line.innerHTML = `
                    <span>${number} ÷ ${i} = ${quotient} remainder ${remainder}</span>
                    <span style="color: #dc3545;">✗ Not a factor</span>
                `;
            }
            
            container.appendChild(line);
            
            // Stop after finding all factors (when i > sqrt(number) and we've found the pair)
            if (i > Math.sqrt(number) && factors.length > 0) break;
        }
        
        // Show final factor list
        const factorsList = document.createElement('div');
        factorsList.innerHTML = `<p style="margin-top: 15px;"><strong>All factors of ${number}:</strong></p>`;
        
        const factorsContainer = document.createElement('div');
        factorsContainer.className = 'factor-list';
        
        factors.forEach(factor => {
            const span = document.createElement('span');
            span.className = 'factor-item';
            span.textContent = factor;
            factorsContainer.appendChild(span);
        });
        
        factorsList.appendChild(factorsContainer);
        container.appendChild(factorsList);
    }

    createHCFComparison() {
        const container = document.getElementById('hcf-comparison');
        container.innerHTML = '';
        
        const factorsA = this.getFactors(this.currentNumbers.a);
        const factorsB = this.getFactors(this.currentNumbers.b);
        const commonFactors = this.getCommonFactors(factorsA, factorsB);
        
        // Show both factor lists
        const comparison = document.createElement('div');
        comparison.innerHTML = `
            <p><strong>Factors of ${this.currentNumbers.a}:</strong></p>
            <div class="factor-list" style="margin-bottom: 15px;">
                ${factorsA.map(f => `<span class="factor-item ${commonFactors.includes(f) ? 'common' : ''}">${f}</span>`).join('')}
            </div>
            
            <p><strong>Factors of ${this.currentNumbers.b}:</strong></p>
            <div class="factor-list" style="margin-bottom: 15px;">
                ${factorsB.map(f => `<span class="factor-item ${commonFactors.includes(f) ? 'common' : ''}">${f}</span>`).join('')}
            </div>
            
            <p><strong>Common Factors:</strong></p>
            <div class="factor-list" style="margin-bottom: 15px;">
                ${commonFactors.map(f => `<span class="factor-item ${f === this.currentHCF ? 'hcf' : 'common'}">${f}</span>`).join('')}
            </div>
        `;
        
        container.appendChild(comparison);
        
        const finalNote = document.createElement('p');
        finalNote.innerHTML = `<br><strong>🏴‍☠️ The HCF (Highest Common Factor) is ${this.currentHCF}</strong>`;
        finalNote.style.cssText = 'color: #dc3545; font-size: 1.2em; text-align: center; margin-top: 15px;';
        container.appendChild(finalNote);
    }

    createFactorsRow(number, factors, otherFactors, label) {
        const row = document.createElement('div');
        row.className = 'factors-row';
        row.style.cssText = `
            display: flex;
            align-items: center;
            margin-bottom: 15px;
            gap: 15px;
            flex-wrap: wrap;
            justify-content: center;
        `;
        
        const numberLabel = document.createElement('span');
        numberLabel.className = 'number';
        numberLabel.textContent = `${number} (${label}):`;
        numberLabel.style.cssText = `
            font-weight: bold;
            font-size: 1.2em;
            color: #8b4513;
            min-width: 80px;
        `;
        row.appendChild(numberLabel);
        
        const factorsContainer = document.createElement('div');
        factorsContainer.className = 'factor-boxes';
        factorsContainer.style.cssText = `
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            justify-content: center;
        `;
        
        factors.forEach(factor => {
            const box = document.createElement('div');
            box.className = 'factor-box';
            box.textContent = factor;
            
            // Check if this factor is common with the other number
            if (otherFactors.includes(factor)) {
                box.classList.add('highlight');
                
                // Highlight the HCF specially
                if (factor === this.currentHCF) {
                    box.classList.add('hcf-highlight');
                }
            }
            
            factorsContainer.appendChild(box);
        });
        
        row.appendChild(factorsContainer);
        return row;
    }

    getCommonFactors(factorsA, factorsB) {
        return factorsA.filter(factor => factorsB.includes(factor));
    }

    checkAnswer() {
        const userAnswer = parseInt(document.getElementById('answer-input').value);
        
        if (isNaN(userAnswer) || userAnswer <= 0) {
            this.showFeedback('Please enter a valid positive number!', false);
            return;
        }
        
        if (userAnswer === this.currentHCF) {
            this.score += this.level * 15;
            this.islandsExplored++;
            this.showFeedback(`🎉 Treasure found! The HCF of ${this.currentNumbers.a} and ${this.currentNumbers.b} is indeed ${this.currentHCF}! You've earned ${this.level * 15} gold coins!`, true);
            
            setTimeout(() => {
                if (this.level < this.maxLevel) {
                    this.level++;
                    this.updateDisplay();
                    this.generateNewIsland();
                } else {
                    this.showResults();
                }
            }, 2500);
        } else {
            this.showFeedback(`🏴‍☠️ Not quite right, matey! The HCF of ${this.currentNumbers.a} and ${this.currentNumbers.b} is ${this.currentHCF}. Let's explore the next island!`, false);
            
            setTimeout(() => {
                if (this.level < this.maxLevel) {
                    this.level++;
                    this.updateDisplay();
                    this.generateNewIsland();
                } else {
                    this.showResults();
                }
            }, 3000);
        }
    }

    showFeedback(message, isCorrect) {
        const feedbackArea = document.getElementById('feedback-area');
        feedbackArea.textContent = message;
        feedbackArea.className = `feedback-area ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`;
        feedbackArea.style.display = 'block';
    }

    clearFeedback() {
        const feedbackArea = document.getElementById('feedback-area');
        feedbackArea.style.display = 'none';
        feedbackArea.className = 'feedback-area';
    }

    showHint() {
        const hintText = document.getElementById('hint-text');
        const factorsA = this.getFactors(this.currentNumbers.a);
        const factorsB = this.getFactors(this.currentNumbers.b);
        const commonFactors = this.getCommonFactors(factorsA, factorsB);
        
        const hints = [
            `💡 List all factors of ${this.currentNumbers.a}: ${factorsA.join(', ')}`,
            `💡 List all factors of ${this.currentNumbers.b}: ${factorsB.join(', ')}`,
            `💡 Common factors are: ${commonFactors.join(', ')}`,
            `💡 The HCF is the largest number that divides both ${this.currentNumbers.a} and ${this.currentNumbers.b} evenly`
        ];
        
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        hintText.textContent = randomHint;
        hintText.classList.remove('hidden');
    }

    showResults() {
        document.getElementById('game-area').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('islands-explored').textContent = this.islandsExplored;
    }

    resetGame() {
        this.score = 0;
        this.level = 1;
        this.islandsExplored = 0;
        this.updateDisplay();
        
        document.getElementById('results').classList.add('hidden');
        document.getElementById('tutorial').classList.remove('hidden');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new HCFTreasureHunt();
});