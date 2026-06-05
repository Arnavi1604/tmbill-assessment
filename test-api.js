// test-api.js
const BACKEND_URL = 'http://localhost:5000';

async function runTests() {
  console.log('🤖 Starting OMS API Integration Tests...\n');

  try {
    // 1. Health Check
    console.log('1. Testing Health Check...');
    const healthRes = await fetch(`${BACKEND_URL}/`);
    const health = await healthRes.json();
    console.log('✅ Health Response:', health, '\n');

    // 2. Fetch Active Orders
    console.log('2. Fetching Orders for Store A...');
    const ordersRes = await fetch(`${BACKEND_URL}/api/orders?store_id=store_A&page=1&limit=5`);
    const orders = await ordersRes.json();
    console.log(`✅ Found ${orders.data.length} orders. Meta:`, orders.meta, '\n');

    // 3. Create a New Order
    console.log('3. Placing a New Order for Store B...');
    const createRes = await fetch(`${BACKEND_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        store_id: 'store_B',
        items: [
          { item_id: 'item_1', qty: 2 }, // Burger
          { item_id: 'item_4', qty: 3 }, // Cola
        ],
      }),
    });
    const newOrder = await createRes.json();
    console.log('✅ Order Created Successfully:');
    console.log(`   ID: ${newOrder.data.id}`);
    console.log(`   Total Amount: $${newOrder.data.total_amount}`);
    console.log(`   Status: ${newOrder.data.status}\n`);

    // 4. Update Order Status
    console.log(`4. Advancing Order Status for ${newOrder.data.id}...`);
    const updateRes = await fetch(`${BACKEND_URL}/api/orders/${newOrder.data.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'PREPARING' }),
    });
    const updatedOrder = await updateRes.json();
    console.log(`✅ Status updated to: ${updatedOrder.data.status}\n`);

    // 5. Test Analytics
    console.log('5. Querying Analytics: Revenue Per Store...');
    const revRes = await fetch(`${BACKEND_URL}/api/analytics/revenue-per-store`);
    const rev = await revRes.json();
    console.log('✅ Store Revenue:', rev.data, '\n');

    console.log('6. Querying Analytics: Top 5 Items...');
    const itemsRes = await fetch(`${BACKEND_URL}/api/analytics/top-items`);
    const items = await itemsRes.json();
    console.log('✅ Top Items:', items.data, '\n');

    // 6. Run Archival Process
    console.log('7. Triggering Data Archival Job (orders > 30 days)...');
    const archiveRes = await fetch(`${BACKEND_URL}/api/archive-old-orders`, {
      method: 'POST',
    });
    const archive = await archiveRes.json();
    console.log('✅ Archival Complete:', archive.message, '\n');

    console.log('🚀 All integration tests completed successfully!');
  } catch (err) {
    console.error('❌ Test failed with error:', err.message);
  }
}

runTests();
