// ====== CONFIGURATION ======
const PI_STORAGE_KEY = "PI_DATA_V1";
const AUTO_SAVE_DELAY = 1000; // 1 second delay for auto-save

// ====== DATA MODEL ======
let piData = {
    meta: {
        piNumber: "LS/25-26/70",
        piDate: "19/12/2025",
        validTill: "19/12/2025",
        currency: "INR (₹)",
        invoiceType: "Original for Recipient"
    },
    seller: {
        name: "Akriti Apparels Pvt Ltd",
        address: "Plot no. 9, Sector 27A, Main Mathura Road<br>Faridabad, 121003, Haryana<br>Phone: 98141<br>Email: avh@akriti.biz",
        gst: "06AA1ZB"
    },
    buyer: {
        name: "Hamraz International",
        address: "C-58, Hosiery Complex Noida, Phase-2<br>Gautam Budh Nagar, 201305, U.P<br>Phone: 979427<br>Email: mernt5@houp.com",
        gst: "027N1ZV"
    },
    items: [
        {
            id: 1,
            description: "<strong>Brown/Offwhite Fabric</strong><br>40'sx2/30's / 112x52 58IN Y/D Oxford Stripe<br><small>Approved Option A.</small>",
            hsn: "520832",
            qty: 6720,
            rate: 130.00,
            total: 873600.00
        }
    ],
    charges: {
        taxPercent: 5,
        taxLabel: "Tax (GST 5%)",
        freight: 0,
        freightLabel: "Freight/Shipping"
    },
    totals: {
        subTotal: 873600.00,
        taxAmount: 43680.00,
        freightAmount: 0,
        grandTotal: 917280.00,
        amountWords: "Nine Lakh Seventeen Thousand Two Hundred Eighty Rupees Only"
    },
    terms: {
        paymentTerms: "<li><strong>Terms:</strong> 25% Advance. Balance 75% at dispatch.</li><li><strong>Mode:</strong> Bill to Bill via Cheque/Draft/RTGS/NEFT.</li><li><strong>Delivery:</strong> FOB: 25-30 days, Bulk: 45-50 days.</li><li><strong>Shipping:</strong> Price valid up to Akriti Faridabad. Transport charges extra beyond this point.</li>"
    },
    bank: {
        details: "<li><strong>Bank Name:</strong> HDFC BANK</li><li><strong>Account Name:</strong> Akriti Apparels Pvt Ltd</li><li><strong>A/C No:</strong> 0093027</li><li><strong>IFSC Code:</strong> HD093</li><li><strong>Branch:</strong> Faridabad, Haryana</li>"
    },
    signature: {
        company: "For Akriti Apparels Pvt Ltd",
        details: "<strong>Avanish Chandra Jain</strong><br><small>Director</small><br><small>Authorized Signatory</small>",
        date: "19/12/2025"
    }
};

// ====== AUTO-SAVE DEBOUNCER ======
let saveTimeout = null;

function debounceSave() {
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(savePI, AUTO_SAVE_DELAY);
    showSavingStatus();
}

function showSavingStatus() {
    const statusEl = document.getElementById('saveStatus');
    if (statusEl) {
        statusEl.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> <span>Saving...</span>';
        statusEl.style.color = '#f59e0b';
    }
}

function showSavedStatus() {
    const statusEl = document.getElementById('saveStatus');
    if (statusEl) {
        statusEl.innerHTML = '<i class="fas fa-check-circle"></i> <span>All changes saved</span>';
        statusEl.style.color = '#10b981';
    }
}

// ====== CORE FUNCTIONS ======
function collectPIData() {
    // Update items from table
    updateItemsFromTable();
    
    // Update charges from inputs
    piData.charges.taxPercent = parseFloat(document.getElementById('taxPercent').value) || 0;
    piData.charges.freight = parseFloat(document.getElementById('freightAmount').value) || 0;
    
    // Recalculate totals
    calculateTotals();
    
    return piData;
}

function savePI() {
    // Collect current data
    collectPIData();
    
    // Save to localStorage
    localStorage.setItem(PI_STORAGE_KEY, JSON.stringify(piData));
    
    // Update storage key display
    document.getElementById('storageKey').textContent = PI_STORAGE_KEY;
    
    // Show saved status
    showSavedStatus();
    
    console.log("✅ PI saved to localStorage:", PI_STORAGE_KEY);
    return true;
}

function loadPI() {
    const saved = localStorage.getItem(PI_STORAGE_KEY);
    if (!saved) {
        console.log("No saved PI found, using default");
        return false;
    }
    
    try {
        piData = JSON.parse(saved);
        console.log("📂 PI loaded from localStorage");
        return true;
    } catch (error) {
        console.error("Error loading PI:", error);
        return false;
    }
}

function renderPI() {
    // Load data first
    loadPI();
    
    // Render meta data
    renderMetaData();
    
    // Render parties
    renderParties();
    
    // Render items table
    renderItemsTable();
    
    // Render calculations
    renderCalculations();
    
    // Render terms and bank
    renderTermsAndBank();
    
    // Render signature
    renderSignature();
    
    // Update storage key display
    document.getElementById('storageKey').textContent = PI_STORAGE_KEY;
    
    showSavedStatus();
}

// ====== RENDER FUNCTIONS ======
function renderMetaData() {
    const meta = piData.meta;
    document.querySelector('[data-key="meta.invoiceType"]').innerHTML = meta.invoiceType;
    document.querySelector('[data-key="meta.piNumber"]').innerHTML = meta.piNumber;
    document.querySelector('[data-key="meta.piDate"]').innerHTML = meta.piDate;
    document.querySelector('[data-key="meta.validTill"]').innerHTML = meta.validTill;
    document.querySelector('[data-key="meta.currency"]').innerHTML = meta.currency;
}

function renderParties() {
    // Seller
    document.querySelector('[data-key="seller.name"]').innerHTML = piData.seller.name;
    document.querySelector('[data-key="seller.address"]').innerHTML = piData.seller.address;
    document.querySelector('[data-key="seller.gst"]').innerHTML = piData.seller.gst;
    
    // Buyer
    document.querySelector('[data-key="buyer.name"]').innerHTML = piData.buyer.name;
    document.querySelector('[data-key="buyer.address"]').innerHTML = piData.buyer.address;
    document.querySelector('[data-key="buyer.gst"]').innerHTML = piData.buyer.gst;
}

function renderItemsTable() {
    const tbody = document.getElementById('itemsTableBody');
    tbody.innerHTML = '';
    
    piData.items.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="text-center">${index + 1}</td>
            <td>
                <div contenteditable="true" class="item-desc" data-item-index="${index}" data-field="description" oninput="handleItemEdit(${index}, 'description', this.innerText); debounceSave()">
                    ${item.description}
                </div>
            </td>
            <td>
                <input type="text" class="item-input" value="${item.hsn}" 
                       data-item-index="${index}" data-field="hsn"
                       onchange="handleItemEdit(${index}, 'hsn', this.value); debounceSave()">
            </td>
            <td class="text-center">
                <input type="number" class="item-input text-center" value="${item.qty}" 
                       data-item-index="${index}" data-field="qty"
                       onchange="handleItemEdit(${index}, 'qty', this.value); calculateItemTotal(${index}); debounceSave()">
            </td>
            <td class="text-right">
                <input type="number" step="0.01" class="item-input text-right" value="${item.rate}" 
                       data-item-index="${index}" data-field="rate"
                       onchange="handleItemEdit(${index}, 'rate', this.value); calculateItemTotal(${index}); debounceSave()">
            </td>
            <td class="text-right item-total" data-item-index="${index}">
                ₹ ${formatCurrency(item.total)}
            </td>
            <td>
                ${piData.items.length > 1 ? `<button class="delete-item" onclick="deleteItem(${index})"><i class="fas fa-trash"></i></button>` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
    
    // Update item count
    document.getElementById('itemCount').textContent = piData.items.length;
}

function renderCalculations() {
    // Update charge inputs
    document.getElementById('taxPercent').value = piData.charges.taxPercent;
    document.getElementById('freightAmount').value = piData.charges.freight;
    
    // Update display labels
    document.querySelector('[data-key="charges.taxLabel"]').innerHTML = piData.charges.taxLabel;
    document.querySelector('[data-key="charges.freightLabel"]').innerHTML = piData.charges.freightLabel;
    
    // Update totals
    document.getElementById('subTotal').textContent = `₹ ${formatCurrency(piData.totals.subTotal)}`;
    document.getElementById('taxAmount').textContent = `₹ ${formatCurrency(piData.totals.taxAmount)}`;
    document.getElementById('freightDisplay').textContent = `₹ ${formatCurrency(piData.totals.freightAmount)}`;
    document.getElementById('grandTotal').textContent = `₹ ${formatCurrency(piData.totals.grandTotal)}`;
    
    // Update amount in words
    document.querySelector('[data-key="totals.amountWords"]').innerHTML = piData.totals.amountWords;
}

function renderTermsAndBank() {
    document.querySelector('[data-key="terms.paymentTerms"]').innerHTML = piData.terms.paymentTerms;
    document.querySelector('[data-key="bank.details"]').innerHTML = piData.bank.details;
}

function renderSignature() {
    document.querySelector('[data-key="signature.company"]').innerHTML = piData.signature.company;
    document.querySelector('[data-key="signature.details"]').innerHTML = piData.signature.details;
    document.querySelector('[data-key="signature.date"]').innerHTML = piData.signature.date;
}

// ====== ITEM MANAGEMENT ======
function addNewItem() {
    const newId = piData.items.length > 0 ? Math.max(...piData.items.map(i => i.id)) + 1 : 1;
    const newItem = {
        id: newId,
        description: "New Item Description",
        hsn: "",
        qty: 1,
        rate: 0,
        total: 0
    };
    
    piData.items.push(newItem);
    renderItemsTable();
    calculateTotals();
    savePI();
}

function deleteItem(index) {
    if (piData.items.length <= 1) {
        alert("At least one item is required");
        return;
    }
    
    if (confirm("Delete this item?")) {
        piData.items.splice(index, 1);
        renderItemsTable();
        calculateTotals();
        savePI();
    }
}

function handleItemEdit(index, field, value) {
    if (!piData.items[index]) return;
    
    if (field === 'description') {
        piData.items[index][field] = value;
    } else if (field === 'qty' || field === 'rate') {
        piData.items[index][field] = parseFloat(value) || 0;
    } else {
        piData.items[index][field] = value;
    }
}

function calculateItemTotal(index) {
    const item = piData.items[index];
    if (!item) return;
    
    item.total = item.qty * item.rate;
    
    // Update the display immediately
    const totalEl = document.querySelector(`.item-total[data-item-index="${index}"]`);
    if (totalEl) {
        totalEl.textContent = `₹ ${formatCurrency(item.total)}`;
    }
    
    // Recalculate all totals
    calculateTotals();
}

function updateItemsFromTable() {
    // Get all item rows
    const rows = document.querySelectorAll('#itemsTableBody tr');
    
    piData.items = [];
    rows.forEach((row, index) => {
        const descEl = row.querySelector('.item-desc');
        const hsnInput = row.querySelector('input[data-field="hsn"]');
        const qtyInput = row.querySelector('input[data-field="qty"]');
        const rateInput = row.querySelector('input[data-field="rate"]');
        
        if (descEl && hsnInput && qtyInput && rateInput) {
            piData.items.push({
                id: index + 1,
                description: descEl.innerHTML,
                hsn: hsnInput.value,
                qty: parseFloat(qtyInput.value) || 0,
                rate: parseFloat(rateInput.value) || 0,
                total: (parseFloat(qtyInput.value) || 0) * (parseFloat(rateInput.value) || 0)
            });
        }
    });
}

// ====== CALCULATIONS ======
function calculateTotals() {
    // Calculate subtotal from items
    piData.totals.subTotal = piData.items.reduce((sum, item) => sum + item.total, 0);
    
    // Calculate tax
    const taxPercent = parseFloat(document.getElementById('taxPercent').value) || 0;
    piData.totals.taxAmount = piData.totals.subTotal * (taxPercent / 100);
    
    // Get freight
    const freight = parseFloat(document.getElementById('freightAmount').value) || 0;
    piData.totals.freightAmount = freight;
    
    // Calculate grand total
    piData.totals.grandTotal = piData.totals.subTotal + piData.totals.taxAmount + freight;
    
    // Update display
    renderCalculations();
}

function updateTax() {
    calculateTotals();
    savePI();
}

function updateFreight() {
    calculateTotals();
    savePI();
}

// ====== AMOUNT IN WORDS CONVERSION ======
function convertToWords() {
    const amount = piData.totals.grandTotal;
    piData.totals.amountWords = numberToWords(amount);
    
    document.querySelector('[data-key="totals.amountWords"]').innerHTML = piData.totals.amountWords;
    savePI();
}

function numberToWords(num) {
    // Indian Numbering System
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 
                  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const scales = ['', 'Thousand', 'Lakh', 'Crore'];
    
    if (num === 0) return 'Zero Rupees Only';
    
    // Convert to integer (paise not handled for simplicity)
    let n = Math.floor(num);
    let words = '';
    
    // Handle crores
    if (n >= 10000000) {
        words += convertThreeDigits(Math.floor(n / 10000000)) + ' Crore ';
        n %= 10000000;
    }
    
    // Handle lakhs
    if (n >= 100000) {
        words += convertTwoDigits(Math.floor(n / 100000)) + ' Lakh ';
        n %= 100000;
    }
    
    // Handle thousands
    if (n >= 1000) {
        words += convertThreeDigits(Math.floor(n / 1000)) + ' Thousand ';
        n %= 1000;
    }
    
    // Handle hundreds
    if (n > 0) {
        words += convertThreeDigits(n);
    }
    
    return words.trim() + ' Rupees Only';
    
    function convertThreeDigits(n) {
        let word = '';
        if (n >= 100) {
            word += ones[Math.floor(n / 100)] + ' Hundred ';
            n %= 100;
        }
        if (n > 0) {
            word += convertTwoDigits(n);
        }
        return word.trim();
    }
    
    function convertTwoDigits(n) {
        if (n < 20) {
            return ones[n];
        } else {
            return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
        }
    }
}

// ====== UTILITY FUNCTIONS ======
function formatCurrency(amount) {
    return amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

function handleEdit(element) {
    const key = element.getAttribute('data-key');
    if (!key) return;
    
    // Update piData based on key path
    const keys = key.split('.');
    let target = piData;
    
    for (let i = 0; i < keys.length - 1; i++) {
        if (!target[keys[i]]) target[keys[i]] = {};
        target = target[keys[i]];
    }
    
    target[keys[keys.length - 1]] = element.innerHTML;
    debounceSave();
}

function clearPI() {
    if (!confirm("Clear current Proforma Invoice and start fresh?")) return;
    
    // Reset to default data (keep structure)
    piData = {
        meta: {
            piNumber: "",
            piDate: new Date().toLocaleDateString('en-GB'),
            validTill: "",
            currency: "INR (₹)",
            invoiceType: "Original for Recipient"
        },
        seller: {
            name: "",
            address: "",
            gst: ""
        },
        buyer: {
            name: "",
            address: "",
            gst: ""
        },
        items: [
            {
                id: 1,
                description: "New Item Description",
                hsn: "",
                qty: 1,
                rate: 0,
                total: 0
            }
        ],
        charges: {
            taxPercent: 5,
            taxLabel: "Tax (GST 5%)",
            freight: 0,
            freightLabel: "Freight/Shipping"
        },
        totals: {
            subTotal: 0,
            taxAmount: 0,
            freightAmount: 0,
            grandTotal: 0,
            amountWords: "Zero Rupees Only"
        },
        terms: {
            paymentTerms: ""
        },
        bank: {
            details: ""
        },
        signature: {
            company: "",
            details: "",
            date: new Date().toLocaleDateString('en-GB')
        }
    };
    
    localStorage.removeItem(PI_STORAGE_KEY);
    renderPI();
    console.log("🆕 New PI created");
}

function exportToJSON() {
    collectPIData();
    const dataStr = JSON.stringify(piData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `proforma_invoice_${piData.meta.piNumber || 'draft'}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

// ====== EVENT LISTENERS ======
function setupEventListeners() {
    // Buttons
    document.getElementById('saveDraftBtn').addEventListener('click', savePI);
    document.getElementById('newPIBtn').addEventListener('click', clearPI);
    document.getElementById('addRowBtn').addEventListener('click', addNewItem);
    document.getElementById('addItemBtn').addEventListener('click', addNewItem);
    
    // Print button
    document.getElementById('printBtn').addEventListener('click', () => {
        // Update document title for PDF
        const piNum = piData.meta.piNumber || 'draft';
        document.title = `Proforma_Invoice_${piNum.replace(/\//g, '_')}`;
        
        // Auto-save before print
        savePI();
        
        // Print after a small delay
        setTimeout(() => {
            window.print();
            
            // Restore original title
            setTimeout(() => {
                document.title = "Proforma Invoice Generator";
            }, 100);
        }, 300);
    });
    
    // Global contenteditable handler
    document.addEventListener('input', function(e) {
        if (e.target.hasAttribute('contenteditable') && e.target.hasAttribute('data-key')) {
            debounceSave();
        }
    });
    
    // Before print event
    window.addEventListener('beforeprint', () => {
        // Ensure data is saved
        savePI();
        
        // Hide edit buttons
        document.querySelectorAll('.party-edit-btn, .edit-info-btn, .btn-small').forEach(btn => {
            btn.style.display = 'none';
        });
    });
    
    // After print event
    window.addEventListener('afterprint', () => {
        // Show edit buttons again
        document.querySelectorAll('.party-edit-btn, .edit-info-btn, .btn-small').forEach(btn => {
            btn.style.display = '';
        });
    });
    
    // Auto-save on page unload
    window.addEventListener('beforeunload', () => {
        savePI();
    });
}

// ====== INITIALIZATION ======
document.addEventListener('DOMContentLoaded', function() {
    // Initialize
    renderPI();
    setupEventListeners();
    
    // Show initial status
    showSavedStatus();
    
    console.log("🚀 Proforma Invoice Generator Ready!");
    console.log("📊 Storage Key:", PI_STORAGE_KEY);
    console.log("💾 Auto-save delay:", AUTO_SAVE_DELAY, "ms");
    
    // Check if there's saved data
    if (localStorage.getItem(PI_STORAGE_KEY)) {
        console.log("✅ Found saved PI data");
    } else {
        console.log("📝 No saved data, using default template");
    }
});