import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../data/seed_data.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

/// 19-tangkapan-pilih-tangki
class KruSelectTankScreen extends StatefulWidget {
  const KruSelectTankScreen({super.key});

  @override
  State<KruSelectTankScreen> createState() => _KruSelectTankScreenState();
}

class _KruSelectTankScreenState extends State<KruSelectTankScreen> {
  int _selectedTank = 2;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tanks = store.tanks;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: 'Pilih Tangki',
                subtitle: 'Catat tangkapan per tangki setelah disortir',
                trailing: OceanicPill(
                  label: '${store.filledTankCount} / ${tanks.length} Terisi',
                  backgroundColor: OceanicColors.blueSoft,
                  foregroundColor: const Color(0xFF1D4ED8),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    children: [
                      GridView.builder(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        itemCount: tanks.length,
                        gridDelegate:
                            const SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: 2,
                          crossAxisSpacing: 12,
                          mainAxisSpacing: 12,
                          childAspectRatio: 1.0,
                        ),
                        itemBuilder: (context, idx) {
                          final tank = tanks[idx];
                          final selected = _selectedTank == tank.number;
                          final filled = tank.isFilled;
                          return OceanicCard(
                            onTap: () =>
                                setState(() => _selectedTank = tank.number),
                            color: selected
                                ? OceanicColors.blueSurface
                                : filled
                                    ? OceanicColors.greenSoft
                                    : Colors.white,
                            borderColor: selected
                                ? OceanicColors.primary
                                : filled
                                    ? OceanicColors.greenBorder
                                    : OceanicColors.border,
                            borderWidth: selected ? 2.2 : 1,
                            padding: const EdgeInsets.all(14),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      'Tangki ${tank.number}',
                                      style: const TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    OceanicPill(
                                      label: selected
                                          ? 'Dipilih'
                                          : filled
                                              ? 'Terisi'
                                              : 'Kosong',
                                      backgroundColor: selected
                                          ? OceanicColors.primary
                                          : filled
                                              ? OceanicColors.greenBg
                                              : const Color(0xFFF1F5F9),
                                      foregroundColor: selected
                                          ? Colors.white
                                          : filled
                                              ? OceanicColors.greenDark
                                              : OceanicColors.textSecondary,
                                      fontSize: 9.5,
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 3,
                                      ),
                                    ),
                                  ],
                                ),
                                const Spacer(),
                                Center(
                                  child: Container(
                                    width: 68,
                                    height: 48,
                                    alignment: Alignment.center,
                                    decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(11),
                                      border: Border.all(
                                        color: selected
                                            ? OceanicColors.primary
                                            : filled
                                                ? OceanicColors.greenBorder
                                                : OceanicColors.borderStrong,
                                      ),
                                    ),
                                    child: Text(
                                      tank.code,
                                      style: TextStyle(
                                        fontSize: 12.5,
                                        fontWeight: FontWeight.w800,
                                        color: selected
                                            ? OceanicColors.primary
                                            : filled
                                                ? OceanicColors.greenDark
                                                : OceanicColors.textLight,
                                      ),
                                    ),
                                  ),
                                ),
                                const Spacer(),
                                Text(
                                  filled
                                      ? '${tank.netKg} kg · ${tank.primarySpecies}'
                                      : 'Kosong',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    color: OceanicColors.textPrimary,
                                  ),
                                ),
                                Text(
                                  selected
                                      ? 'Dipilih untuk input'
                                      : filled
                                          ? 'Terisi · siap tambah'
                                          : 'Kapasitas maks. 300 kg',
                                  style: const TextStyle(
                                    fontSize: 10.2,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                      const SizedBox(height: 16),
                      OceanicCard(
                        borderColor: OceanicColors.blueBorder,
                        padding: const EdgeInsets.all(14),
                        child: Row(
                          children: [
                            Container(
                              width: 36,
                              height: 36,
                              alignment: Alignment.center,
                              decoration: const BoxDecoration(
                                color: OceanicColors.blueSoft,
                                shape: BoxShape.circle,
                              ),
                              child: Text(
                                'T$_selectedTank',
                                style: const TextStyle(
                                  color: OceanicColors.primary,
                                  fontWeight: FontWeight.w800,
                                  fontSize: 12,
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Tangki $_selectedTank dipilih',
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.navy,
                                    ),
                                  ),
                                  const Text(
                                    'Lanjutkan untuk mengisi jenis ikan, berat & foto AI',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),
                      OceanicPrimaryButton(
                        label: 'Lanjut',
                        onPressed: () {
                          store.catchDraft.tankNumber = _selectedTank;
                          context.push('/tangkapan-kru/input');
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 20-tangkapan-input (Langkah 1 dari 3)
class KruCatchInputScreen extends StatefulWidget {
  const KruCatchInputScreen({super.key});

  @override
  State<KruCatchInputScreen> createState() => _KruCatchInputScreenState();
}

class _KruCatchInputScreenState extends State<KruCatchInputScreen> {
  final _speciesCtrl = TextEditingController(text: 'Tongkol');
  final _weightCtrl = TextEditingController(text: '42');
  String _selectedChip = 'Tongkol';

  @override
  void dispose() {
    _speciesCtrl.dispose();
    _weightCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tankNum = store.catchDraft.tankNumber;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: 'Tangki $tankNum',
                subtitle: 'Langkah 1 dari 3 · Jenis dan berat',
                trailing: const OceanicPill(
                  label: '1 dari 3',
                  backgroundColor: OceanicColors.blueSoft,
                  foregroundColor: OceanicColors.primary,
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _StepProgressBar(step: 1),
                      const SizedBox(height: 16),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Jenis ikan',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            TextField(
                              controller: _speciesCtrl,
                              decoration: const InputDecoration(
                                hintText: 'Cari atau pilih jenis ikan',
                                prefixIcon: Icon(Icons.search_rounded),
                              ),
                            ),
                            const SizedBox(height: 12),
                            const Text(
                              'Sering dipilih',
                              style: TextStyle(
                                fontSize: 11.5,
                                color: OceanicColors.textSecondary,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: SeedData.commonSpecies.map((sp) {
                                final active = _selectedChip == sp;
                                return ChoiceChip(
                                  label: Text(sp),
                                  selected: active,
                                  selectedColor: OceanicColors.navy,
                                  backgroundColor: OceanicColors.blueSurface,
                                  labelStyle: TextStyle(
                                    color: active
                                        ? Colors.white
                                        : OceanicColors.navy,
                                    fontWeight: FontWeight.w600,
                                    fontSize: 12,
                                  ),
                                  onSelected: (_) {
                                    setState(() {
                                      _selectedChip = sp;
                                      if (sp != 'Lainnya') {
                                        _speciesCtrl.text = sp;
                                      }
                                    });
                                  },
                                );
                              }).toList(),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Berat (kg)',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            TextField(
                              controller: _weightCtrl,
                              keyboardType: TextInputType.number,
                              style: const TextStyle(
                                fontSize: 22,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.navy,
                              ),
                              decoration: const InputDecoration(
                                suffixText: 'kg',
                                suffixStyle: TextStyle(
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.textSecondary,
                                ),
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              'Kapasitas sisa Tangki $tankNum: 258 kg',
                              style: const TextStyle(
                                fontSize: 11.2,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 22),
                      OceanicPrimaryButton(
                        label: 'Lanjut ke Pindai AI',
                        icon: Icons.camera_alt_rounded,
                        onPressed: () {
                          final w = int.tryParse(_weightCtrl.text.trim()) ?? 42;
                          final sp = _speciesCtrl.text.trim().isEmpty
                              ? 'Tongkol'
                              : _speciesCtrl.text.trim();
                          store.catchDraft
                            ..species = sp
                            ..aiDetectedSpecies = sp
                            ..weightKg = w.clamp(1, 300)
                            ..aiConfidence = 92;
                          context.push('/tangkapan-kru/foto-ai');
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 21-tangkapan-foto-ai (Langkah 2 dari 3)
class KruAiCameraScreen extends StatefulWidget {
  const KruAiCameraScreen({super.key});

  @override
  State<KruAiCameraScreen> createState() => _KruAiCameraScreenState();
}

class _KruAiCameraScreenState extends State<KruAiCameraScreen> {
  bool _flashOn = false;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    return Scaffold(
      backgroundColor: const Color(0xFF0A1424),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 22),
          child: Column(
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: () => context.pop(),
                    icon: const Icon(
                      Icons.chevron_left_rounded,
                      color: Colors.white,
                      size: 30,
                    ),
                  ),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Langkah 2/3 · Pindai AI',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 15.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          'AI Scanner Aktif',
                          style: TextStyle(
                            color: Color(0xFF86EFAC),
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () => setState(() => _flashOn = !_flashOn),
                    icon: Icon(
                      _flashOn
                          ? Icons.flash_on_rounded
                          : Icons.flash_off_rounded,
                      color: _flashOn ? const Color(0xFFFDE047) : Colors.white70,
                      size: 18,
                    ),
                    label: Text(
                      'Flash',
                      style: TextStyle(
                        color: _flashOn ? const Color(0xFFFDE047) : Colors.white,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              // Simulated Camera Viewfinder.
              Expanded(
                child: Container(
                  width: double.infinity,
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFF0E2340), Color(0xFF193C6A)],
                    ),
                    borderRadius: BorderRadius.circular(26),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.16),
                    ),
                  ),
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      Positioned(
                        top: 16,
                        child: OceanicPill(
                          label: 'KAMERA · FOKUS OK',
                          backgroundColor: Colors.black.withValues(alpha: 0.45),
                          foregroundColor: const Color(0xFF86EFAC),
                          dotColor: const Color(0xFF4ADE80),
                        ),
                      ),
                      Container(
                        width: 240,
                        height: 220,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(22),
                          border: Border.all(
                            color: const Color(0xFF60A5FA),
                            width: 2.5,
                          ),
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              Icons.set_meal_rounded,
                              size: 86,
                              color: Colors.white.withValues(alpha: 0.72),
                            ),
                            const SizedBox(height: 10),
                            Text(
                              'Tangki ${store.catchDraft.tankNumber} · ${store.catchDraft.species}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.w700,
                                fontSize: 13.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const Positioned(
                        bottom: 22,
                        left: 20,
                        right: 20,
                        child: Column(
                          children: [
                            Text(
                              'Letakkan ikan di dalam bingkai',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            SizedBox(height: 4),
                            Text(
                              'Pastikan cahaya cukup dan ikan terlihat jelas.',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: Colors.white70,
                                fontSize: 11.5,
                              ),
                            ),
                            SizedBox(height: 10),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                _CamHint('✓ Pencahayaan baik'),
                                SizedBox(width: 8),
                                _CamHint('✓ Jarak optimal'),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 22),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  TextButton.icon(
                    onPressed: () {
                      store.catchDraft.hasPhoto = true;
                      context.push('/tangkapan-kru/hasil-ai');
                    },
                    icon: const Icon(
                      Icons.photo_library_outlined,
                      color: Colors.white,
                    ),
                    label: const Text(
                      'Galeri',
                      style: TextStyle(color: Colors.white),
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      store.catchDraft.hasPhoto = true;
                      context.push('/tangkapan-kru/hasil-ai');
                    },
                    child: Container(
                      width: 72,
                      height: 72,
                      padding: const EdgeInsets.all(5),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: Colors.white, width: 3),
                      ),
                      child: Container(
                        decoration: const BoxDecoration(
                          shape: BoxShape.circle,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () => setState(() {}),
                    icon: const Icon(
                      Icons.cameraswitch_outlined,
                      color: Colors.white,
                    ),
                    label: const Text(
                      'Ganti',
                      style: TextStyle(color: Colors.white),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CamHint extends StatelessWidget {
  const _CamHint(this.label);

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(99),
      ),
      child: Text(
        label,
        style: const TextStyle(
          color: Color(0xFFDCFCE7),
          fontSize: 10.5,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

/// 22-tangkapan-hasil-ai (Langkah 3 dari 3)
class KruAiResultScreen extends StatefulWidget {
  const KruAiResultScreen({super.key});

  @override
  State<KruAiResultScreen> createState() => _KruAiResultScreenState();
}

class _KruAiResultScreenState extends State<KruAiResultScreen> {
  String? _overrideSpecies;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final draft = store.catchDraft;
    final selectedSpecies = _overrideSpecies ?? draft.aiDetectedSpecies;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Hasil Pindai AI',
                subtitle: 'Langkah 3 dari 3 · Periksa hasil',
                trailing: OceanicPill(
                  label: '3 dari 3',
                  backgroundColor: OceanicColors.greenBg,
                  foregroundColor: OceanicColors.greenDark,
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const _StepProgressBar(step: 3),
                      const SizedBox(height: 16),
                      Container(
                        width: double.infinity,
                        height: 190,
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.sea,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.card,
                        ),
                        child: Stack(
                          alignment: Alignment.center,
                          children: [
                            Icon(
                              Icons.set_meal_rounded,
                              size: 88,
                              color: Colors.white.withValues(alpha: 0.78),
                            ),
                            Positioned(
                              top: 14,
                              left: 14,
                              child: OceanicPill(
                                label:
                                    '${draft.aiDetectedSpecies} · ${draft.aiConfidence}%',
                                backgroundColor: OceanicColors.green,
                                foregroundColor: Colors.white,
                              ),
                            ),
                            const Positioned(
                              bottom: 14,
                              right: 14,
                              child: OceanicPill(
                                label: 'Akurasi Tinggi',
                                backgroundColor: Color(0xCC0B1E40),
                                foregroundColor: Color(0xFF86EFAC),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'AI mendeteksi',
                              style: TextStyle(
                                fontSize: 11.5,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Row(
                              children: [
                                Text(
                                  selectedSpecies,
                                  style: const TextStyle(
                                    fontSize: 22,
                                    fontWeight: FontWeight.w800,
                                    color: OceanicColors.navy,
                                  ),
                                ),
                                const Spacer(),
                                OceanicPill(
                                  label: 'Keyakinan ${draft.aiConfidence}%',
                                  backgroundColor: OceanicColors.greenBg,
                                  foregroundColor: OceanicColors.greenDark,
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Tangki ${draft.tankNumber} · Berat input: ${draft.weightKg} kg',
                              style: const TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w600,
                                color: OceanicColors.textBody,
                              ),
                            ),
                            const SizedBox(height: 4),
                            const Text(
                              'Saran AI digunakan untuk membantu pencatatan, bukan hitungan otomatis final.',
                              style: TextStyle(
                                fontSize: 11,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Alternatif jika kurang tepat',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 8,
                              children: ['Tongkol', 'Cakalang', 'Tenggiri', 'Kembung']
                                  .map(
                                    (alt) => ChoiceChip(
                                      label: Text(alt),
                                      selected: selectedSpecies == alt,
                                      selectedColor: OceanicColors.navy,
                                      labelStyle: TextStyle(
                                        color: selectedSpecies == alt
                                            ? Colors.white
                                            : OceanicColors.navy,
                                        fontSize: 12,
                                        fontWeight: FontWeight.w600,
                                      ),
                                      onSelected: (_) =>
                                          setState(() => _overrideSpecies = alt),
                                    ),
                                  )
                                  .toList(),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 20),
                      OceanicPrimaryButton(
                        label: 'Konfirmasi & Simpan Tangki',
                        icon: Icons.check_circle_outline_rounded,
                        onPressed: () {
                          draft.species = selectedSpecies;
                          store.saveCatchDraft();
                          context.go('/tangkapan-kru/tersimpan');
                        },
                      ),
                      const SizedBox(height: 10),
                      OceanicSecondaryButton(
                        label: 'Foto Ulang',
                        onPressed: () => context.pop(),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 23-tangkapan-ringkasan
class KruCatchSavedScreen extends StatelessWidget {
  const KruCatchSavedScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final draft = store.catchDraft;
    final matched = draft.species == draft.aiDetectedSpecies;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: SizedBox.expand(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(22, 26, 22, 26),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  const Spacer(),
                  Container(
                    width: 82,
                    height: 82,
                  decoration: BoxDecoration(
                    color: OceanicColors.greenBg,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: OceanicColors.greenBorder,
                      width: 3,
                    ),
                  ),
                  child: const Icon(
                    Icons.check_rounded,
                    color: OceanicColors.greenDark,
                    size: 46,
                  ),
                ),
                const SizedBox(height: 18),
                Text(
                  'Tangki ${draft.tankNumber} tersimpan',
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: OceanicColors.navy,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Disimpan di ponsel dan dikirim otomatis\nsaat terhubung ke mercusuar.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12.8,
                    color: OceanicColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 12),
                const OceanicPill(
                  label: 'Pending Sync',
                  backgroundColor: OceanicColors.amberBg,
                  foregroundColor: OceanicColors.amberDark,
                  dotColor: OceanicColors.amber,
                ),
                const SizedBox(height: 22),
                OceanicCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Ringkasan tangki',
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          color: OceanicColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      InfoKeyValueRow(
                        label: 'Tangki',
                        value: 'Tangki #0${draft.tankNumber}',
                      ),
                      InfoKeyValueRow(
                        label: 'Jenis Ikan',
                        value: draft.species,
                      ),
                      InfoKeyValueRow(
                        label: 'Berat Tercatat',
                        value: '${draft.weightKg} kg',
                      ),
                      InfoKeyValueRow(
                        label: 'Verifikasi AI',
                        value: matched ? 'AI sesuai' : 'Dikoreksi kru',
                      ),
                      InfoKeyValueRow(
                        label: 'Tangki Terisi',
                        value:
                            '${store.filledTankCount} dari ${store.tanks.length} tangki',
                        showDivider: false,
                      ),
                    ],
                  ),
                ),
                const Spacer(),
                OceanicPrimaryButton(
                  label: 'Lihat Riwayat Kru',
                  onPressed: () => context.go('/riwayat'),
                ),
                const SizedBox(height: 10),
                OceanicSecondaryButton(
                  label: 'Catat Tangki Lain',
                  onPressed: () => context.go('/tangkapan-kru'),
                ),
              ],
            ),
          ),
          ),
        ),
      ),
    );
  }
}

class _StepProgressBar extends StatelessWidget {
  const _StepProgressBar({required this.step});

  final int step;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: List.generate(3, (i) {
        final done = i < step;
        return Expanded(
          child: Container(
            height: 5,
            margin: EdgeInsets.only(right: i < 2 ? 6 : 0),
            decoration: BoxDecoration(
              color: done ? OceanicColors.primary : OceanicColors.borderStrong,
              borderRadius: BorderRadius.circular(99),
            ),
          ),
        );
      }),
    );
  }
}
