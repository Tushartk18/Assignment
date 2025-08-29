export function getVariantMultiplier(metalId: string, goldCarat: '24K'|'22K'|'18K', silverGrade: 'Pure'|'Sterling'): number {
	if (metalId === 'gold') {
		if (goldCarat === '24K') return 1.0;
		if (goldCarat === '22K') return 22/24;
		if (goldCarat === '18K') return 18/24;
	}
	if (metalId === 'silver') {
		if (silverGrade === 'Pure') return 1.0;
		if (silverGrade === 'Sterling') return 0.925;
	}
	return 1.0;
}
