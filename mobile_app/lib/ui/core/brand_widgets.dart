import 'package:flutter/material.dart';

class OceanicEmblem extends StatelessWidget {
  const OceanicEmblem({
    super.key,
    required this.size,
    this.white = false,
  });

  final double size;
  final bool white;

  // Keys out opaque white interior pixels while turning blue/gold artwork white.
  static const List<double> _whiteKeyMatrix = <double>[
    0, 0, 0, 0, 255,
    0, 0, 0, 0, 255,
    0, 0, 0, 0, 255,
    -1.5, -1.5, -1.5, 4.35, 0,
  ];

  @override
  Widget build(BuildContext context) {
    final image = Image.asset(
      'assets/ui/logo Oceanic Sails.png',
      width: size,
      height: size,
      fit: BoxFit.contain,
      filterQuality: FilterQuality.high,
    );
    if (!white) return image;
    return ColorFiltered(
      colorFilter: const ColorFilter.matrix(_whiteKeyMatrix),
      child: image,
    );
  }
}

class OceanicWordmark extends StatelessWidget {
  const OceanicWordmark({
    super.key,
    required this.width,
    this.white = false,
  });

  final double width;
  final bool white;

  @override
  Widget build(BuildContext context) {
    // Original PNG is rotated +90deg with slight asymmetric padding (dy=-26 on 1920px).
    // Rotating quarterTurns: 3 (-90deg) + shifting +1.35% width centers it optically.
    final content = SizedBox(
      width: width,
      child: Transform.translate(
        offset: Offset(width * 0.0135, 0),
        child: FittedBox(
          fit: BoxFit.contain,
          child: RotatedBox(
            quarterTurns: 3,
            child: Image.asset(
              'assets/ui/Oceanic Sails.png',
              filterQuality: FilterQuality.high,
            ),
          ),
        ),
      ),
    );
    if (!white) return content;
    return ColorFiltered(
      colorFilter: const ColorFilter.matrix(<double>[
        0, 0, 0, 0, 255,
        0, 0, 0, 0, 255,
        0, 0, 0, 0, 255,
        -1.5, -1.5, -1.5, 4.35, 0,
      ]),
      child: content,
    );
  }
}

class OceanicHeaderWordmark extends StatelessWidget {
  const OceanicHeaderWordmark({
    super.key,
    this.height = 30,
    this.white = true,
  });

  final double height;
  final bool white;

  static const List<double> _whiteKeyMatrix = <double>[
    0, 0, 0, 0, 255,
    0, 0, 0, 0, 255,
    0, 0, 0, 0, 255,
    -1.5, -1.5, -1.5, 4.35, 0,
  ];

  Widget _part(String asset, double h) {
    final img = RotatedBox(
      quarterTurns: 3,
      child: Image.asset(
        asset,
        height: h,
        fit: BoxFit.contain,
        filterQuality: FilterQuality.high,
      ),
    );
    if (!white) return img;
    return ColorFiltered(
      colorFilter: const ColorFilter.matrix(_whiteKeyMatrix),
      child: img,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        _part('assets/ui/Oceanic.png', height * 2.55),
        const SizedBox(width: 6),
        _part('assets/ui/Sails.png', height * 1.95),
      ],
    );
  }
}
