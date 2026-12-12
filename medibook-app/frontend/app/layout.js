import './globals.css';
import { Defs, Nav } from '../components';

export const metadata = { title: 'MediBook: Doctor Appointment Booking System' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Defs />
        <Nav />
        <main>{children}</main>
        <footer>MediBook: Doctor Appointment Booking System</footer>
      </body>
    </html>
  );
}
