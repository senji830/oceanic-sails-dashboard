import 'package:flutter/material.dart';

class OceanicColors {
  static const Color navy = Color(0xFF1F2F6B);
  static const Color navyDark = Color(0xFF112B6A);
  static const Color navyDeep = Color(0xFF0B1E40);
  static const Color primary = Color(0xFF0A6CFF);
  static const Color primaryWeb = Color(0xFF1668E3);
  static const Color royal = Color(0xFF1D6EF2);
  static const Color blueSoft = Color(0xFFE8F1FF);
  static const Color blueSurface = Color(0xFFEFF6FF);
  static const Color blueBorder = Color(0xFFCFE0FF);
  static const Color blueTint = Color(0xFFDBEAFE);

  static const Color bgTop = Color(0xFFE6F1FF);
  static const Color bgMid = Color(0xFFF2F7FF);
  static const Color bgBottom = Color(0xFFF4F7FC);
  static const Color desktopBackdrop = Color(0xFFE6ECF5);
  static const Color surface = Colors.white;
  static const Color surfaceMuted = Color(0xFFF8FAFC);

  static const Color border = Color(0xFFE6EDF7);
  static const Color borderStrong = Color(0xFFCBD5E1);
  static const Color borderInput = Color(0xFF8A97B0);
  static const Color divider = Color(0xFFEEF2F8);

  static const Color textPrimary = Color(0xFF1A202C);
  static const Color textDark = Color(0xFF0F172A);
  static const Color textBody = Color(0xFF4A5568);
  static const Color textSecondary = Color(0xFF64748B);
  static const Color textMuted = Color(0xFF8A94A8);
  static const Color textLight = Color(0xFF94A3B8);

  static const Color green = Color(0xFF16A34A);
  static const Color greenDark = Color(0xFF15803D);
  static const Color greenDeep = Color(0xFF0F5132);
  static const Color greenBg = Color(0xFFDCFCE7);
  static const Color greenSoft = Color(0xFFF0FDF4);
  static const Color greenBorder = Color(0xFFBBF7D0);

  static const Color amber = Color(0xFFD97706);
  static const Color amberDark = Color(0xFFB45309);
  static const Color amberDeep = Color(0xFF92400E);
  static const Color amberBright = Color(0xFFF59E0B);
  static const Color amberBg = Color(0xFFFEF3C7);
  static const Color amberSoft = Color(0xFFFFFBEB);
  static const Color amberBorder = Color(0xFFFDE68A);

  static const Color red = Color(0xFFDC2626);
  static const Color redDark = Color(0xFFB91C1C);
  static const Color redDeep = Color(0xFF881322);
  static const Color redBright = Color(0xFFEF4444);
  static const Color redBg = Color(0xFFFEE2E2);
  static const Color redSoft = Color(0xFFFEF2F2);
  static const Color redBorder = Color(0xFFFECACA);

  static const Color seaTop = Color(0xFF091936);
  static const Color seaMid = Color(0xFF0D254E);
  static const Color seaBottom = Color(0xFF123266);
  static const Color gold = Color(0xFFE8C987);
  static const Color cyan = Color(0xFF0284C7);
  static const Color cyanBg = Color(0xFFE0F2FE);
}

class OceanicGradients {
  static const LinearGradient pageBg = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    stops: [0.0, 0.28, 1.0],
    colors: [OceanicColors.bgTop, OceanicColors.bgMid, OceanicColors.bgBottom],
  );

  static const LinearGradient heroBlue = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    stops: [0.0, 0.55, 1.0],
    colors: [OceanicColors.navyDark, Color(0xFF1448A8), OceanicColors.royal],
  );

  static const LinearGradient loginBlue = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    stops: [0.0, 0.47, 1.0],
    colors: [Color(0xFF071B4D), Color(0xFF0B3A9E), Color(0xFF1B5BDB)],
  );

  static const LinearGradient heroGreen = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    stops: [0.0, 0.55, 1.0],
    colors: [OceanicColors.greenDeep, OceanicColors.greenDark, OceanicColors.green],
  );

  static const LinearGradient heroRed = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    stops: [0.0, 0.55, 1.0],
    colors: [OceanicColors.redDeep, Color(0xFFC81E1E), OceanicColors.redBright],
  );

  static const LinearGradient heroAmber = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    stops: [0.0, 0.55, 1.0],
    colors: [OceanicColors.amberDeep, OceanicColors.amber, OceanicColors.amberBright],
  );

  static const LinearGradient sea = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    stops: [0.0, 0.55, 1.0],
    colors: [OceanicColors.seaTop, OceanicColors.seaMid, OceanicColors.seaBottom],
  );

  static const LinearGradient sosDark = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    stops: [0.0, 0.5, 1.0],
    colors: [Color(0xFF2A070D), Color(0xFF5B0D17), Color(0xFF22060B)],
  );
}

class OceanicShadows {
  static List<BoxShadow> get card => const [
        BoxShadow(
          color: Color(0x111F2F6B),
          blurRadius: 18,
          offset: Offset(0, 4),
        ),
      ];

  static List<BoxShadow> get soft => const [
        BoxShadow(
          color: Color(0x141F2F6B),
          blurRadius: 10,
          offset: Offset(0, 2),
        ),
      ];

  static List<BoxShadow> get button => const [
        BoxShadow(
          color: Color(0x381F2F6B),
          blurRadius: 16,
          offset: Offset(0, 6),
        ),
      ];

  static List<BoxShadow> get nav => const [
        BoxShadow(
          color: Color(0x140F172A),
          blurRadius: 18,
          offset: Offset(0, -4),
        ),
      ];
}

ThemeData buildOceanicTheme() {
  return ThemeData(
    useMaterial3: true,
    scaffoldBackgroundColor: OceanicColors.bgBottom,
    fontFamilyFallback: const ['Poppins', 'Inter', 'Segoe UI', 'Roboto', 'sans-serif'],
    colorScheme: ColorScheme.fromSeed(
      seedColor: OceanicColors.primary,
      primary: OceanicColors.navy,
      secondary: OceanicColors.primary,
      surface: OceanicColors.surface,
      error: OceanicColors.red,
    ),
    textTheme: const TextTheme(
      headlineMedium: TextStyle(
        fontSize: 22,
        fontWeight: FontWeight.w700,
        color: OceanicColors.navy,
        height: 1.25,
      ),
      titleLarge: TextStyle(
        fontSize: 18,
        fontWeight: FontWeight.w700,
        color: OceanicColors.navy,
        height: 1.25,
      ),
      titleMedium: TextStyle(
        fontSize: 14.5,
        fontWeight: FontWeight.w700,
        color: OceanicColors.textPrimary,
        height: 1.3,
      ),
      bodyMedium: TextStyle(
        fontSize: 13,
        fontWeight: FontWeight.w400,
        color: OceanicColors.textBody,
        height: 1.4,
      ),
      bodySmall: TextStyle(
        fontSize: 11.5,
        fontWeight: FontWeight.w400,
        color: OceanicColors.textSecondary,
        height: 1.35,
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      hintStyle: const TextStyle(color: OceanicColors.textMuted, fontSize: 13.5),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: OceanicColors.borderInput, width: 1.2),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: OceanicColors.primary, width: 1.6),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: OceanicColors.red, width: 1.3),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: OceanicColors.red, width: 1.6),
      ),
    ),
  );
}
