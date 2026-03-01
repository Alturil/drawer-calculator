/**
 * Unit tests for Drawer Calculator Service
 */

const {
  calculateDrawerDimensions,
  validateInput,
  calculateHorizontal,
  calculateVertical,
  validateResults
} = require('../src/services/drawerCalculator');

describe('Drawer Calculator Service', () => {
  describe('validateInput', () => {
    test('should pass validation with valid input', () => {
      const config = {
        cavityWidth: 600,
        cavityHeight: 800,
        numberOfDrawers: 4,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const errors = validateInput(config);
      expect(errors).toHaveLength(0);
    });

    test('should fail validation with negative cavity width', () => {
      const config = {
        cavityWidth: -100,
        cavityHeight: 800,
        numberOfDrawers: 4,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const errors = validateInput(config);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('Cavity width');
    });

    test('should fail validation with zero drawers', () => {
      const config = {
        cavityWidth: 600,
        cavityHeight: 800,
        numberOfDrawers: 0,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const errors = validateInput(config);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('Number of drawers');
    });

    test('should fail validation with non-integer drawer count', () => {
      const config = {
        cavityWidth: 600,
        cavityHeight: 800,
        numberOfDrawers: 3.5,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const errors = validateInput(config);
      expect(errors.length).toBeGreaterThan(0);
    });

    test('should fail validation with unknown assembly method', () => {
      const config = {
        cavityWidth: 600,
        cavityHeight: 800,
        numberOfDrawers: 4,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'invalid_method'
      };

      const errors = validateInput(config);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('Unknown assembly method');
    });

    test('should accept valid drawerHeights array', () => {
      const config = {
        cavityWidth: 600, cavityHeight: 800, numberOfDrawers: 3,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
        slideSpacing: 12.7, sidePanelThickness: 18, assemblyMethod: 'butt_join',
        drawerHeights: [{ value: 150, unit: 'mm' }, null, { value: 30, unit: 'pct' }],
      };
      expect(validateInput(config)).toHaveLength(0);
    });

    test('should error if drawerHeights length does not match numberOfDrawers', () => {
      const config = {
        cavityWidth: 600, cavityHeight: 800, numberOfDrawers: 3,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
        slideSpacing: 12.7, sidePanelThickness: 18, assemblyMethod: 'butt_join',
        drawerHeights: [{ value: 150, unit: 'mm' }],
      };
      const errors = validateInput(config);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toMatch(/length/i);
    });

    test('should error if a drawerHeights entry has non-positive value', () => {
      const config = {
        cavityWidth: 600, cavityHeight: 800, numberOfDrawers: 2,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
        slideSpacing: 12.7, sidePanelThickness: 18, assemblyMethod: 'butt_join',
        drawerHeights: [{ value: -50, unit: 'mm' }, null],
      };
      const errors = validateInput(config);
      expect(errors.length).toBeGreaterThan(0);
    });

    test('should error if a drawerHeights entry has invalid unit', () => {
      const config = {
        cavityWidth: 600, cavityHeight: 800, numberOfDrawers: 2,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
        slideSpacing: 12.7, sidePanelThickness: 18, assemblyMethod: 'butt_join',
        drawerHeights: [{ value: 100, unit: 'cm' }, null],
      };
      const errors = validateInput(config);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('calculateHorizontal', () => {
    test('should calculate front and back piece length correctly', () => {
      const config = {
        cavityWidth: 600,
        slideSpacing: 12.7,
        sidePanelThickness: 18
      };

      const result = calculateHorizontal(config);

      // Expected: 600 - (12.7 * 2) - (18 * 2) = 600 - 25.4 - 36 = 538.6
      // This is the length of the front and back pieces of the drawer box
      expect(result.leftSlideSpace).toBe(12.7);
      expect(result.leftSidePanelThickness).toBe(18);
      expect(result.frontBackPieceLength).toBeCloseTo(538.6, 1);
      expect(result.rightSidePanelThickness).toBe(18);
      expect(result.rightSlideSpace).toBe(12.7);
      expect(result.total).toBe(600);
    });

    test('should handle different slide spacing', () => {
      const config = {
        cavityWidth: 500,
        slideSpacing: 15,
        sidePanelThickness: 18
      };

      const result = calculateHorizontal(config);

      // Expected: 500 - (15 * 2) - (18 * 2) = 500 - 30 - 36 = 434
      expect(result.frontBackPieceLength).toBe(434);
    });
  });

  describe('calculateVertical', () => {
    test('should calculate drawer heights correctly for multiple drawers', () => {
      const config = {
        cavityHeight: 800,
        numberOfDrawers: 4,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20
      };

      const result = calculateVertical(config);

      // Available height: 800 - 50 - 50 - (20 * 3) = 800 - 100 - 60 = 640
      // Per drawer: 640 / 4 = 160
      expect(result.bottomSpacing).toBe(50);
      expect(result.topSpacing).toBe(50);
      expect(result.drawers).toHaveLength(4);
      expect(result.drawers[0].height).toBe(160);
      expect(result.drawers[1].height).toBe(160);
      expect(result.spacingBetweenDrawers).toHaveLength(3);
      expect(result.spacingBetweenDrawers[0]).toBe(20);
      expect(result.totalDrawerHeight).toBe(640);
      expect(result.total).toBe(800);
    });

    test('should calculate correctly for single drawer', () => {
      const config = {
        cavityHeight: 400,
        numberOfDrawers: 1,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20
      };

      const result = calculateVertical(config);

      // Available height: 400 - 50 - 50 = 300
      expect(result.drawers).toHaveLength(1);
      expect(result.drawers[0].height).toBe(300);
      expect(result.spacingBetweenDrawers).toHaveLength(0);
      expect(result.totalDrawerHeight).toBe(300);
    });

    test('should index drawers starting from 1', () => {
      const config = {
        cavityHeight: 600,
        numberOfDrawers: 3,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20
      };

      const result = calculateVertical(config);

      expect(result.drawers[0].index).toBe(1);
      expect(result.drawers[1].index).toBe(2);
      expect(result.drawers[2].index).toBe(3);
    });

    test('should use equal heights when drawerHeights is omitted (regression)', () => {
      const config = {
        cavityHeight: 800, numberOfDrawers: 4,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
      };
      const result = calculateVertical(config);
      expect(result.drawers.every(d => d.height === 160)).toBe(true);
    });

    test('should apply specified mm heights and distribute remainder equally', () => {
      const config = {
        cavityHeight: 800, numberOfDrawers: 4,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
        drawerHeights: [{ value: 200, unit: 'mm' }, null, null, null],
      };
      const result = calculateVertical(config);
      expect(result.drawers[0].height).toBe(200);
      expect(result.drawers[1].height).toBeCloseTo(440 / 3, 5);
      expect(result.drawers[2].height).toBeCloseTo(440 / 3, 5);
      expect(result.drawers[3].height).toBeCloseTo(440 / 3, 5);
    });

    test('should apply percentage heights correctly', () => {
      const config = {
        cavityHeight: 800, numberOfDrawers: 2,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
        drawerHeights: [{ value: 25, unit: 'pct' }, null],
      };
      const result = calculateVertical(config);
      // available = 800 - 50 - 50 - 20 = 680; 25% = 170; auto = 510
      expect(result.drawers[0].height).toBeCloseTo(170, 5);
      expect(result.drawers[1].height).toBeCloseTo(510, 5);
    });

    test('should produce negative heights when specs exceed available space (caught by validateResults)', () => {
      const config = {
        cavityHeight: 800, numberOfDrawers: 3,
        bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
        drawerHeights: [{ value: 400, unit: 'mm' }, { value: 400, unit: 'mm' }, null],
      };
      const result = calculateVertical(config);
      expect(result.drawers[2].height).toBeLessThan(0);
    });
  });

  describe('validateResults', () => {
    test('should have no errors for valid results', () => {
      const horizontal = {
        frontBackPieceLength: 500
      };
      const vertical = {
        drawers: [{ height: 150 }]
      };

      const { errors, warnings } = validateResults(horizontal, vertical);

      expect(errors).toHaveLength(0);
      expect(warnings).toHaveLength(0);
    });

    test('should error on negative front/back piece length', () => {
      const horizontal = {
        frontBackPieceLength: -50
      };
      const vertical = {
        drawers: [{ height: 150 }]
      };

      const { errors } = validateResults(horizontal, vertical);

      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('Insufficient cavity width');
    });

    test('should error on negative drawer height', () => {
      const horizontal = {
        frontBackPieceLength: 500
      };
      const vertical = {
        drawers: [{ height: -50 }]
      };

      const { errors } = validateResults(horizontal, vertical);

      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('Insufficient cavity height');
    });

    test('should warn on very small front/back piece length', () => {
      const horizontal = {
        frontBackPieceLength: 30
      };
      const vertical = {
        drawers: [{ height: 150 }]
      };

      const { warnings } = validateResults(horizontal, vertical);

      expect(warnings.length).toBeGreaterThan(0);
      expect(warnings[0]).toContain('very small');
    });

    test('should warn on very small drawer height', () => {
      const horizontal = {
        frontBackPieceLength: 500
      };
      const vertical = {
        drawers: [{ height: 30 }]
      };

      const { warnings } = validateResults(horizontal, vertical);

      expect(warnings.length).toBeGreaterThan(0);
      expect(warnings[0]).toContain('very small');
    });
  });

  describe('calculateDrawerDimensions (integration)', () => {
    test('should return successful calculation for valid input', () => {
      const config = {
        cavityWidth: 600,
        cavityHeight: 800,
        numberOfDrawers: 4,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const result = calculateDrawerDimensions(config);

      expect(result.success).toBe(true);
      expect(result.result).toBeDefined();
      expect(result.result.frontBackPieceLength).toBeCloseTo(538.6, 1);
      expect(result.result.drawerHeight).toBe(160);
      expect(result.result.isValid).toBe(true);
    });

    test('should return errors for insufficient space', () => {
      const config = {
        cavityWidth: 50,  // Too small
        cavityHeight: 100, // Too small
        numberOfDrawers: 5,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const result = calculateDrawerDimensions(config);

      expect(result.success).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should include all breakdown information', () => {
      const config = {
        cavityWidth: 600,
        cavityHeight: 800,
        numberOfDrawers: 3,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const result = calculateDrawerDimensions(config);

      expect(result.result.horizontalBreakdown).toBeDefined();
      expect(result.result.verticalBreakdown).toBeDefined();
      expect(result.result.verticalBreakdown.drawers).toHaveLength(3);
      expect(result.result.verticalBreakdown.spacingBetweenDrawers).toHaveLength(2);
    });

    test('should validate and reject invalid input', () => {
      const config = {
        cavityWidth: -100,
        cavityHeight: 800,
        numberOfDrawers: 4,
        bottomSpacing: 50,
        topSpacing: 50,
        drawerSpacing: 20,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const result = calculateDrawerDimensions(config);

      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.result).toBeNull();
    });

    test('should handle edge case with no spacing between drawers', () => {
      const config = {
        cavityWidth: 600,
        cavityHeight: 600,
        numberOfDrawers: 2,
        bottomSpacing: 0,
        topSpacing: 0,
        drawerSpacing: 0,
        slideSpacing: 12.7,
        sidePanelThickness: 18,
        assemblyMethod: 'butt_join'
      };

      const result = calculateDrawerDimensions(config);

      expect(result.success).toBe(true);
      expect(result.result.drawerHeight).toBe(300); // 600 / 2
    });
  });

  describe('drawerDepth (optional)', () => {
    const baseConfig = {
      cavityWidth: 600,
      cavityHeight: 800,
      numberOfDrawers: 3,
      bottomSpacing: 50,
      topSpacing: 50,
      drawerSpacing: 20,
      slideSpacing: 12.7,
      sidePanelThickness: 18,
      assemblyMethod: 'butt_join',
    };

    it('should include sidePieceLength when drawerDepth is provided', () => {
      const result = calculateDrawerDimensions({ ...baseConfig, drawerDepth: 400 });
      expect(result.success).toBe(true);
      expect(result.result.sidePieceLength).toBe(400);
    });

    it('should not include sidePieceLength when drawerDepth is absent', () => {
      const result = calculateDrawerDimensions(baseConfig);
      expect(result.success).toBe(true);
      expect(result.result.sidePieceLength).toBeUndefined();
    });

    it('should fail validation when drawerDepth is not a positive number', () => {
      const result = calculateDrawerDimensions({ ...baseConfig, drawerDepth: -10 });
      expect(result.success).toBe(false);
      expect(result.errors[0]).toMatch(/drawer depth/i);
    });
  });

  describe('face calculations (inset)', () => {
    const baseConfig = {
      cavityWidth: 600, cavityHeight: 800, numberOfDrawers: 2,
      bottomSpacing: 50, topSpacing: 50, drawerSpacing: 20,
      slideSpacing: 12.7, sidePanelThickness: 18, assemblyMethod: 'butt_join',
    };

    test('inset face width = cavityWidth - 2 * reveal', () => {
      const result = calculateDrawerDimensions({
        ...baseConfig,
        faceConfig: { type: 'inset', reveal: 3 },
      });
      expect(result.success).toBe(true);
      // available = 800 - 50 - 50 - 20 = 680; drawerHeight = 340
      // faceWidth = 600 - 6 = 594
      expect(result.result.drawerFaces).toHaveLength(2);
      expect(result.result.drawerFaces[0].faceWidth).toBe(594);
      expect(result.result.drawerFaces[0].faceHeight).toBe(340);
      expect(result.result.drawerFaces[1].faceWidth).toBe(594);
      expect(result.result.drawerFaces[1].faceHeight).toBe(340);
    });

    test('inset face height equals individual drawer height for non-equal drawers', () => {
      const result = calculateDrawerDimensions({
        ...baseConfig,
        drawerHeights: [{ value: 200, unit: 'mm' }, null],
        faceConfig: { type: 'inset', reveal: 3 },
      });
      expect(result.success).toBe(true);
      // available = 680; drawer1 = 200; drawer2 = 480
      expect(result.result.drawerFaces[0].faceHeight).toBe(200);
      expect(result.result.drawerFaces[1].faceHeight).toBe(480);
    });

    test('defaults to inset reveal 3 when faceConfig omitted', () => {
      const result = calculateDrawerDimensions(baseConfig);
      expect(result.result.drawerFaces[0].faceWidth).toBe(594); // 600 - 6
    });

    test('reveal=0 produces faceWidth equal to cavityWidth', () => {
      const result = calculateDrawerDimensions({
        ...baseConfig,
        faceConfig: { type: 'inset', reveal: 0 },
      });
      expect(result.result.drawerFaces[0].faceWidth).toBe(600);
    });

    test('adds warning when reveal*2 > drawerSpacing (faces would overlap)', () => {
      const result = calculateDrawerDimensions({
        ...baseConfig,
        faceConfig: { type: 'inset', reveal: 15 }, // 30 > 20
      });
      expect(result.warnings.some(w => /overlap/i.test(w))).toBe(true);
    });

    test('no overlap warning for single drawer', () => {
      const result = calculateDrawerDimensions({
        ...baseConfig,
        numberOfDrawers: 1,
        faceConfig: { type: 'inset', reveal: 15 },
      });
      expect(result.warnings.some(w => /overlap/i.test(w))).toBe(false);
    });

    test('drawerHeight in result is null when heights differ', () => {
      const result = calculateDrawerDimensions({
        ...baseConfig,
        drawerHeights: [{ value: 200, unit: 'mm' }, null],
      });
      expect(result.result.drawerHeight).toBeNull();
    });

    test('drawerHeight in result is a number when heights are equal', () => {
      const result = calculateDrawerDimensions(baseConfig);
      expect(typeof result.result.drawerHeight).toBe('number');
    });
  });
});
