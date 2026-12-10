
// STEP ONE: Interfaces

interface Product {
    id: number;
    name: string;
    price: number;
}

interface ProductReview {
    productId: number;
    customerName: string;
    rating: number;
    comment: string;
}

interface SalesReport {
    totalSales: number;
    unitsSold: number;
    averagePrice: number;
}


// STEP TWO: Custom Error Classes

class NetworkError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "NetworkError";
    }
}

class DataError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "DataError";
    }
}


// STEP THREE: The Functions

// fetchProductCatalog (fetch skincare products)
function fetchProductCatalog(): Promise<Product[]> {
    return new Promise((resolve, reject) => {

        console.log("Fetching skincare product catalog...");

        setTimeout(() => {
            if (Math.random() < 0.8) {
                resolve([
                    { id: 1, name: "Vitamin C Serum", price: 45 },
                    { id: 2, name: "Hydrating Moisturizer", price: 25 },
                    { id: 3, name: "SPF 50 Sunscreen", price: 30 }
                ]);
            } else {
                reject(new NetworkError("Failed to fetch product catalog!"));
            }
        }, 1000);
    });
}


// fetchProductReviews (fetch reviews for a specific product)
function fetchProductReviews(productId: number): Promise<ProductReview[]> {
    return new Promise((resolve, reject) => {

        console.log(`Fetching reviews for product ID ${productId}...`);

        setTimeout(() => {
            if (Math.random() < 0.8) {

                if (productId === 1) {
                    resolve([
                        {
                            productId: 1,
                            customerName: "Sarah",
                            rating: 5,
                            comment: "Makes my skin glow!"
                        }
                    ]);

                } else if (productId === 2) {
                    resolve([
                        {
                            productId: 2,
                            customerName: "Emma",
                            rating: 5,
                            comment: "Perfect for dry skin!"
                        }
                    ]);

                } else if (productId === 3) {
                    resolve([
                        {
                            productId: 3,
                            customerName: "Sophia",
                            rating: 4,
                            comment: "Lightweight and no white cast!"
                        }
                    ]);

                } else {
                    reject(new DataError("Product reviews not found!"));
                }

            } else {
                reject(new NetworkError(
                    `Failed to fetch reviews for product ID ${productId}`
                ));
            }
        }, 1500);
    });
}


// fetchSalesReport (fetch skincare sales information)
function fetchSalesReport(): Promise<SalesReport> {
    return new Promise((resolve, reject) => {

        console.log("Fetching skincare sales report...");

        setTimeout(() => {
            const randomNumber = Math.random();

            if (randomNumber < 0.8) {
                resolve({
                    totalSales: 15000,
                    unitsSold: 500,
                    averagePrice: 30
                });

            } else if (randomNumber < 0.9) {
                reject(new NetworkError("Failed to fetch sales report!"));

            } else {
                reject(new DataError("Sales report contains missing data!"));
            }
        }, 1000);
    });
}


// STEP FOUR: Retry Mechanism

// Retry failed network requests
function retry<T>(apiCall: () => Promise<T>, retries: number = 2): Promise<T> {

    return apiCall()
        .catch((error: Error) => {
            if (error instanceof NetworkError && retries > 0) {

                console.log(`Request failed! Retrying... (${retries} retries left)`);

                return retry(apiCall, retries - 1);
            }

            throw error;
        });
}


// STEP FIVE: Consume the Promises

// Chain the Promises to display products, reviews, and sales report

console.log("Loading skincare dashboard...");

retry(() => fetchProductCatalog())

    .then((products) => {
        console.log("Product Catalog:", products);

        // Fetch reviews for each skincare product
        const reviewPromises = products.map((product) => {
            return retry(() => fetchProductReviews(product.id))
                .then((reviews) => {
                    console.log(`Reviews for ${product.name}:`, reviews);
                })
                .catch((error: Error) => {
                    console.error(error.name, error.message);
                });
        });

        // Wait for all product review requests to finish
        return Promise.all(reviewPromises);
    })

    .catch((error: Error) => {
        console.error(error.name, error.message);
    })

    .then(() => {
        return retry(() => fetchSalesReport());
    })

    .then((report) => {
        console.log("Sales Report:", report);
        console.log("Total Sales: $", report.totalSales);
        console.log("Units Sold:", report.unitsSold);
        console.log("Average Price: $", report.averagePrice);
    })

    .catch((error: Error) => {
        console.error(error.name, error.message);
    })

    .finally(() => {
        console.log("All API calls have been attempted.");
    });
