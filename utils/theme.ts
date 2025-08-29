import { useColorScheme as useRNColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

export function useEffectiveColorScheme(): 'light' | 'dark' {
	const systemScheme = useRNColorScheme();
	const pref = useSelector((s: RootState) => s.preferences.theme);
	if (pref === 'system') return (systemScheme === 'dark' ? 'dark' : 'light');
	return pref;
}
