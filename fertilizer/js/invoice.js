// AgriSupply Tax Invoice & Printable PDF Receipt Engine

function downloadInvoice(orderId, amount, method, items) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        alert('Please allow popups to download/print your Tax Invoice.');
        return;
    }

    const dateStr = new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const savedAddress = JSON.parse(localStorage.getItem('fertishop_address')) || {
        name: 'Rahul Sharma',
        phone: '+91 98765 43210',
        street: 'Farm 42, Mandya Agricultural Belt',
        city: 'Mandya',
        state: 'Karnataka',
        pincode: '571401'
    };

    const cartItems = items || JSON.parse(localStorage.getItem('fertishop_cart')) || [
        { name: 'Soluble NPK 19-19-19 Fertilizer', quantity: 2, price: 650, unit: '5 kg Bag' },
        { name: 'Bio-Organic Compost', quantity: 1, price: 499, unit: '25 kg Bag' }
    ];

    let itemsTableRows = '';
    let grandTotal = 0;

    cartItems.forEach((item, index) => {
        const qty = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;
        const subtotal = qty * price;
        grandTotal += subtotal;

        itemsTableRows += `
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 10px; text-align: center;">${index + 1}</td>
                <td style="padding: 10px; font-weight: bold; color: #0f172a;">${item.name} (${item.unit || 'Standard Unit'})</td>
                <td style="padding: 10px; text-align: center;">${qty}</td>
                <td style="padding: 10px; text-align: right;">₹${price.toFixed(2)}</td>
                <td style="padding: 10px; text-align: right; font-weight: bold; color: #15803d;">₹${subtotal.toFixed(2)}</td>
            </tr>
        `;
    });

    const finalPaid = amount ? parseFloat(amount) : grandTotal;
    const gstAmount = Math.round(finalPaid * 0.05);
    const netAmount = finalPaid - gstAmount;

    const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Tax Invoice - ${orderId || 'AGRI-OFFICIAL'}</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 30px; color: #334155; }
            .invoice-box { max-width: 800px; margin: auto; border: 1px solid #cbd5e1; padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #15803d; padding-bottom: 15px; margin-bottom: 20px; }
            .brand { font-size: 28px; font-weight: 800; color: #15803d; text-transform: uppercase; letter-spacing: 1px; }
            .badge { background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
            .info-grid { display: flex; justify-content: space-between; margin-bottom: 25px; font-size: 14px; }
            .info-block { width: 48%; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
            .info-title { font-weight: 800; text-transform: uppercase; font-size: 11px; color: #64748b; margin-bottom: 6px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 14px; }
            th { background: #0f172a; color: #ffffff; padding: 12px; text-align: left; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; }
            .summary { margin-left: auto; width: 300px; font-size: 14px; }
            .summary-row { display: flex; justify-content: space-between; padding: 6px 0; }
            .summary-total { border-top: 2px solid #15803d; font-size: 18px; font-weight: 800; color: #15803d; padding-top: 10px; margin-top: 6px; }
            .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
            @media print {
                .no-print { display: none; }
                .invoice-box { border: none; box-shadow: none; padding: 0; }
            }
        </style>
    </head>
    <body>
        <div class="invoice-box">
            <div class="header">
                <div>
                    <div class="brand">🌱 AgriSupply</div>
                    <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Official Agricultural Supplies Tax Invoice</div>
                </div>
                <div style="text-align: right;">
                    <span class="badge">GST Paid Invoice</span>
                    <div style="font-size: 13px; font-weight: bold; margin-top: 8px; color: #0f172a;">GSTIN: 29AGRISUPPLY123Z5</div>
                </div>
            </div>

            <div class="info-grid">
                <div class="info-block">
                    <div class="info-title">Order & Invoice Details</div>
                    <div><strong>Invoice No:</strong> INV-${orderId || 'AGRI-9821'}</div>
                    <div><strong>Order Date:</strong> ${dateStr}</div>
                    <div><strong>Payment Method:</strong> ${method || 'Online Payment'}</div>
                    <div><strong>Payment Status:</strong> <span style="color: #15803d; font-weight: bold;">COMPLETED</span></div>
                </div>
                <div class="info-block">
                    <div class="info-title">Farmer Shipping Address</div>
                    <div><strong>${savedAddress.name}</strong> (${savedAddress.phone})</div>
                    <div>${savedAddress.street}</div>
                    <div>${savedAddress.city}, ${savedAddress.state} - ${savedAddress.pincode}</div>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th style="text-align: center;">#</th>
                        <th>Agricultural Item Details</th>
                        <th style="text-align: center;">Qty</th>
                        <th style="text-align: right;">Unit Price</th>
                        <th style="text-align: right;">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsTableRows}
                </tbody>
            </table>

            <div class="summary">
                <div class="summary-row">
                    <span>Taxable Value:</span>
                    <span>₹${netAmount.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                    <span>5% Agri GST:</span>
                    <span>₹${gstAmount.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping Charges:</span>
                    <span style="color: #15803d; font-weight: bold;">FREE</span>
                </div>
                <div class="summary-row summary-total">
                    <span>Total Amount:</span>
                    <span>₹${finalPaid.toFixed(2)}</span>
                </div>
            </div>

            <div class="footer">
                <p>This is a computer-generated tax invoice. No signature required.</p>
                <p>© 2026 AgriSupply Agricultural Products & Delivery System.</p>
                <div class="no-print" style="margin-top: 20px;">
                    <button onclick="window.print()" style="background: #15803d; color: white; border: none; padding: 12px 24px; font-weight: bold; border-radius: 8px; cursor: pointer; font-size: 14px;">🖨️ Print / Save as PDF Invoice</button>
                </div>
            </div>
        </div>
        <script>
            window.onload = function() {
                setTimeout(function() { window.print(); }, 500);
            };
        </script>
    </body>
    </html>
    `;

    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
}
