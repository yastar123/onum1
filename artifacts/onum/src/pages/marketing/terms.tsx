export default function Terms() {
  return (
    <div className="container max-w-4xl mx-auto py-20 px-4">
      <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
      <div className="prose dark:prose-invert max-w-none">
        <p>Welcome to ONum. By using our service, you agree to these terms.</p>
        <h2>1. Service Description</h2>
        <p>ONum provides temporary virtual phone numbers for receiving SMS codes for verification purposes. The numbers provided are generally disposable and may not be available for reuse.</p>
        <h2>2. User Responsibilities</h2>
        <p>You agree to use our service for lawful purposes only. You must not use the numbers provided for spam, fraud, or any illegal activities.</p>
        <h2>3. Payments and Refunds</h2>
        <p>All sales are final once an OTP is successfully received. If a number fails to receive an OTP within the specified time window, the order will be cancelled and your balance will be refunded automatically.</p>
      </div>
    </div>
  );
}
