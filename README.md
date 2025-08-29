# Metals Tracker

A React Native app built with Expo that displays live prices of precious metals such as Gold, Silver, Platinum, Palladium, Rhodium, and Iridium.

## Features

### 🏠 Dashboard (Landing Page)
- **Metal Tiles**: Beautiful cards displaying each precious metal
- **Live Prices**: Current market prices in USD per ounce
- **Price Changes**: 24-hour price changes with visual indicators
- **Grade Information**: Shows purity grades (24K, 999, etc.)
- **Last Updated**: Timestamps for each price update
- **Loading States**: Smooth loading animations while fetching data
- **Pull to Refresh**: Swipe down to refresh prices

### 📊 Metal Details Page
- **Detailed View**: Comprehensive information about selected metal
- **Historical Charts**: Interactive price charts for different time periods
- **Time Periods**: 6 days, 15 days, and 30 days of historical data
- **Price Statistics**: Highest, lowest, and average prices
- **Price Changes**: Visual representation of price movements
- **Metal Information**: Symbol, grade, and unit details

### 🎨 Modern UI/UX
- **Clean Design**: Minimal and mobile-friendly interface
- **Responsive Layout**: Works on all screen sizes
- **Smooth Animations**: Fluid transitions and interactions
- **Color-coded Changes**: Green for gains, red for losses
- **Professional Typography**: Clear and readable text

## Technologies Used

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **TypeScript**: Type-safe JavaScript
- **React Navigation**: Navigation between screens
- **React Native Chart Kit**: Beautiful charts and graphs
- **Expo Vector Icons**: Professional iconography

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)

### Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd metals-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on your device**
   - Scan the QR code with Expo Go app (iOS/Android)
   - Press 'i' for iOS simulator
   - Press 'a' for Android emulator
   - Press 'w' for web browser

## Project Structure

```
metals-tracker/
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.tsx      # Dashboard page
│   │   └── _layout.tsx    # Tab layout
│   ├── metal-details.tsx  # Metal details page
│   └── _layout.tsx        # Root layout
├── components/            # Reusable components
│   ├── MetalTile.tsx      # Metal card component
│   └── PriceChart.tsx     # Chart component
├── services/              # API and data services
│   └── metalApi.ts        # Mock API service
├── constants/             # App constants
└── assets/               # Images and fonts
```

## API Integration

The app currently uses a mock API service that simulates real metal price data. To integrate with real APIs:

### Option 1: Metals-API
```typescript
// Replace mock service with real API calls
const API_KEY = 'your-api-key';
const BASE_URL = 'https://metals-api.com/api';

export class MetalApiService {
  static async getAllMetals(): Promise<MetalPrice[]> {
    const response = await fetch(`${BASE_URL}/latest?access_key=${API_KEY}&base=USD&symbols=XAU,XAG,XPT,XPD,XRH,XIR`);
    const data = await response.json();
    // Transform data to match MetalPrice interface
  }
}
```

### Option 2: GoldAPI
```typescript
// Alternative API integration
const API_KEY = 'your-goldapi-key';
const BASE_URL = 'https://www.goldapi.io/api';

export class MetalApiService {
  static async getAllMetals(): Promise<MetalPrice[]> {
    const response = await fetch(`${BASE_URL}/XAU/USD`, {
      headers: {
        'x-access-token': API_KEY,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    // Transform data to match MetalPrice interface
  }
}
```

## Customization

### Adding New Metals
Edit `services/metalApi.ts` to add more metals:

```typescript
const metalsData: MetalDetails[] = [
  // ... existing metals
  {
    id: 'osmium',
    name: 'Osmium',
    symbol: 'Os',
    currentPrice: 7890.12,
    unit: 'USD/oz',
    grade: '999.5',
    // ... other properties
  }
];
```

### Styling
- Colors are defined in component styles
- Primary color: `#007AFF`
- Success color: `#4CAF50`
- Error color: `#F44336`

### Chart Customization
Modify `components/PriceChart.tsx` to customize:
- Chart colors and styling
- Data point appearance
- Axis labels and formatting
- Chart dimensions

## Features to Add

- [ ] Real-time price updates
- [ ] Price alerts and notifications
- [ ] Portfolio tracking
- [ ] Currency conversion
- [ ] Price comparison tools
- [ ] News and market analysis
- [ ] Offline support
- [ ] Dark mode theme

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ using React Native and Expo**
