const id = process.argv[2];
const n = Number(process.argv[3] ?? 10);
const send = () =>
    fetch(`http://localhost:3000/products/${id}/stock`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json' },
        body: JSON.stringify({ quantity: -1 }),
    }).then((r) => r.status);
const statuses = await Promise.all(Array.from({ length: n }, send));
console.log(statuses.join(' '));
const p = await (await fetch(`http://localhost:3000/products/${id}`)).json();
console.log('stock ที่เหลือ =', p.stock)