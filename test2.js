import http from 'k6/http'
import { sleep } from 'k6'
export const options = {

    stages: [
        { duration: '4s', target: 2 }, // Ramp up to 2 virtual users over 4 seconds
        { duration: '5s', target: 5 }, // Stay at 5 virtual users for 5 seconds
        { duration: '3s', target: 0 }, // Ramp down to 0 virtual users over 3 seconds
    ],

    thresholds: {
        http_req_duration: ['p(95)<400'],
        http_req_failed: ['rate<0.1'],
        checks: ['rate>0.9'] // Ensure that at least 90% of checks pass
    }
};

export default function() {
    const response = http.get('https://quickpizza.grafana.com/', options);

    check(response, {
        'status is 200': (r) => r.status === 200,
        // 'response time is less than 400ms': (r) => r.timings.duration < 400,
        'body contains expected text': (r) => { 
            return r.body.includes('pizza') 
        },
        // 'content type is text/html': (r) => r.headers['Content-Type'].includes('text/html'),
        // 'response size is less than 1MB': (r) => r.body.length < 1024 * 1024,
        // 'response time is less than 200ms for 50% of requests': (r) => r.timings.duration < 200,
        // 'response time is less than 300ms for 75% of requests': (r) => r.timings.duration < 300,
        // 'response time is less than 500ms for 95% of requests': (r) => r.timings.duration < 500,
        // 'response time is less than 1000ms for 99% of requests': (r) => r.timings.duration < 1000
    })

    http.get('https://quickpizza.grafana.com/api/pizzas', {
        tags: { name: 'api_request' }
    });
    sleep(1);

}