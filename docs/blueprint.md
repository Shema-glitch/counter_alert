# **App Name**: CounterAlert

## Core Features:

- Help Request Initiation: Allow staff to indicate that assistance is required via a button press on a tablet. This action will write the request and its timestamp to the Firestore database.
- Countdown Timer: Implement a 20-second countdown timer on the tablet after the help button is pressed, reassuring the customer that help is on the way.
- Real-time Status Updates: Utilize Firestore to provide real-time status updates between the tablet and staff mobile devices.
- Mobile Notification: Send push notifications to staff mobile devices via Firebase Cloud Messaging (FCM) when a help request is initiated.
- Arrival Confirmation: Allow staff to confirm their arrival via a button press on their mobile device. This action updates the status in Firestore.
- Customer Resolution Indication: Provide status updates on the tablet ('Coming right away...', 'He's here') based on the staff's confirmation, updating from the firestore data.

## Style Guidelines:

- Primary color: Light Blue (#A7D1AB), conveying a sense of helpfulness.
- Background color: Very light Blue (#E6F1E6), a desaturated shade of the primary.
- Accent color: Yellowish-green (#A1B842) used for call to action and arrival confirmation.
- Body and headline font: 'PT Sans', a humanist sans-serif to provide modern look and warmth.
- Use clear and simple icons for notification alerts and confirmation status.
- Maintain a clean, straightforward layout for ease of use on both the tablet and mobile interfaces.
- Incorporate subtle animations for countdown and status updates to provide a visually engaging experience. When countdown starts, when the help is initiated, and when the sender says or confirms that he is here, there is a relaxing animation or motion graphic that the help has arrived.