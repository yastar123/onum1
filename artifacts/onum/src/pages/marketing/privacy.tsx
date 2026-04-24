export default function Privacy() {
  return (
    <div className="container max-w-4xl mx-auto py-20 px-4">
      <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
      <div className="prose dark:prose-invert max-w-none">
        <p>Your privacy is important to us at ONum. This policy explains how we handle your data.</p>
        <h2>Data Collection</h2>
        <p>We collect minimal personal data required to provide our service, such as your email address for account management and payment history for billing purposes.</p>
        <h2>SMS Content</h2>
        <p>We temporarily store incoming SMS messages so they can be displayed to you. Once an order is completed or expires, the SMS content may be deleted from our active database.</p>
        <h2>Third Parties</h2>
        <p>We do not sell your personal data to third parties. We may share necessary information with payment processors to handle transactions.</p>
      </div>
    </div>
  );
}
