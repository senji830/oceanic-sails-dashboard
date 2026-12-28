import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../core/app_widgets.dart';
import '../../core/brand_widgets.dart';
import '../../core/theme.dart';

class ChangePasswordScreen extends StatefulWidget {
  const ChangePasswordScreen({super.key, this.isFirstLogin = false});

  final bool isFirstLogin;

  @override
  State<ChangePasswordScreen> createState() => _ChangePasswordScreenState();
}

class _ChangePasswordScreenState extends State<ChangePasswordScreen> {
  final _oldCtrl = TextEditingController();
  final _newCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  bool _hideOld = true;
  bool _hideNew = true;
  bool _hideConfirm = true;

  bool get _hasMinLen => _newCtrl.text.length >= 8;
  bool get _hasLetterAndDigit =>
      RegExp(r'[A-Za-z]').hasMatch(_newCtrl.text) &&
      RegExp(r'\d').hasMatch(_newCtrl.text);
  bool get _isDifferent =>
      _newCtrl.text.isNotEmpty && _newCtrl.text != _oldCtrl.text;
  bool get _matchesConfirm =>
      _confirmCtrl.text.isNotEmpty && _confirmCtrl.text == _newCtrl.text;

  @override
  void dispose() {
    _oldCtrl.dispose();
    _newCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_hasMinLen || !_hasLetterAndDigit) {
      showOceanicSnack(
        context,
        'Kata sandi baru minimal 8 karakter dengan kombinasi huruf dan angka.',
        isError: true,
      );
      return;
    }
    if (!_matchesConfirm) {
      showOceanicSnack(
        context,
        'Konfirmasi kata sandi baru belum cocok.',
        isError: true,
      );
      return;
    }
    final store = AppScope.of(context);
    if (store.api.isCrewSession) {
      final err = await store.api.changeCrewPassword(
        currentPin: _oldCtrl.text,
        newPassword: _newCtrl.text,
      );
      if (!mounted) return;
      if (err != null) {
        showOceanicSnack(context, err, isError: true);
        return;
      }
    }
    store.completeFirstPasswordChange();
    if (!mounted) return;
    showOceanicSnack(context, 'Kata sandi berhasil diperbarui.');
    context.go('/beranda');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Stack(
          children: [
            Positioned(
              top: -40,
              right: -40,
              child: Container(
                width: 170,
                height: 170,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const Color(0xFFD9E8FF).withValues(alpha: 0.45),
                ),
              ),
            ),
            Positioned.fill(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(26, 16, 26, 28),
                child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (!widget.isFirstLogin)
                    Align(
                      alignment: Alignment.centerLeft,
                      child: IconButton(
                        onPressed: () => context.pop(),
                        icon: const Icon(Icons.chevron_left_rounded, size: 28),
                      ),
                    ),
                  const Center(child: OceanicEmblem(size: 86)),
                  const SizedBox(height: 8),
                  const Center(
                    child: Text(
                      'Oceanic Sails',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: OceanicColors.navy,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Center(
                    child: OceanicPill(
                      label: widget.isFirstLogin
                          ? 'Login Pertama · Keamanan Akun'
                          : 'Pengaturan Keamanan Akun',
                      backgroundColor: OceanicColors.blueSoft,
                      foregroundColor: OceanicColors.primary,
                      borderColor: OceanicColors.blueBorder,
                    ),
                  ),
                  const SizedBox(height: 22),
                  const Text(
                    'Ganti Kata Sandi',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                      color: OceanicColors.navy,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    widget.isFirstLogin
                        ? 'Ini login pertama. Buat kata sandi baru\nsebelum memakai aplikasi.'
                        : 'Buat kata sandi baru yang kuat untuk menjaga\nkeamanan akun pelayaran Anda.',
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 12.5,
                      color: OceanicColors.textSecondary,
                      height: 1.4,
                    ),
                  ),
                  const SizedBox(height: 26),
                  _PasswordField(
                    label: widget.isFirstLogin
                        ? 'Kata sandi awal (dari admin)'
                        : 'Kata sandi lama',
                    hint: 'Masukkan kata sandi awal',
                    controller: _oldCtrl,
                    obscure: _hideOld,
                    onToggle: () => setState(() => _hideOld = !_hideOld),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 16),
                  _PasswordField(
                    label: 'Kata sandi baru',
                    hint: 'Masukkan kata sandi baru',
                    controller: _newCtrl,
                    obscure: _hideNew,
                    onToggle: () => setState(() => _hideNew = !_hideNew),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 16),
                  _PasswordField(
                    label: 'Konfirmasi kata sandi baru',
                    hint: 'Ulangi kata sandi baru',
                    controller: _confirmCtrl,
                    obscure: _hideConfirm,
                    onToggle: () => setState(() => _hideConfirm = !_hideConfirm),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 20),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: OceanicColors.blueSurface,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: OceanicColors.blueBorder),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Row(
                          children: [
                            Icon(
                              Icons.shield_outlined,
                              size: 18,
                              color: OceanicColors.primary,
                            ),
                            SizedBox(width: 8),
                            Text(
                              'Syarat kata sandi',
                              style: TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.navy,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        const Text(
                          'Minimal 8 karakter, kombinasi huruf dan angka.',
                          style: TextStyle(
                            fontSize: 11.5,
                            color: OceanicColors.textBody,
                          ),
                        ),
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            _ReqChip('Min. 8 karakter', _hasMinLen),
                            _ReqChip('Huruf & angka', _hasLetterAndDigit),
                            _ReqChip('Sandi baru', _isDifferent),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  OceanicPrimaryButton(
                    label: 'Simpan dan Masuk',
                    onPressed: _save,
                  ),
                  const SizedBox(height: 16),
                  Center(
                    child: Text.rich(
                      TextSpan(
                        text: 'Ada kendala? ',
                        style: const TextStyle(
                          fontSize: 12.5,
                          color: OceanicColors.textSecondary,
                        ),
                        children: [
                          WidgetSpan(
                            child: GestureDetector(
                              onTap: () => showOceanicSnack(
                                context,
                                'Hubungi Admin Pelabuhan Cilacap: (0282) 534-210',
                              ),
                              child: const Text(
                                'Hubungi Admin',
                                style: TextStyle(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.primary,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  const Center(
                    child: Text(
                      'Pelabuhan Perikanan Cilacap · Oceanic Sails V.1.0',
                      style: TextStyle(
                        fontSize: 11,
                        color: OceanicColors.textLight,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            ),
          ],
        ),
      ),
    );
  }
}

class _PasswordField extends StatelessWidget {
  const _PasswordField({
    required this.label,
    required this.hint,
    required this.controller,
    required this.obscure,
    required this.onToggle,
    required this.onChanged,
  });

  final String label;
  final String hint;
  final TextEditingController controller;
  final bool obscure;
  final VoidCallback onToggle;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontSize: 13.5,
            fontWeight: FontWeight.w600,
            color: OceanicColors.textPrimary,
          ),
        ),
        const SizedBox(height: 6),
        TextField(
          controller: controller,
          obscureText: obscure,
          onChanged: onChanged,
          decoration: InputDecoration(
            hintText: hint,
            suffixIcon: IconButton(
              icon: Icon(
                obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                color: OceanicColors.textSecondary,
                size: 20,
              ),
              onPressed: onToggle,
            ),
          ),
        ),
      ],
    );
  }
}

class _ReqChip extends StatelessWidget {
  const _ReqChip(this.label, this.met);

  final String label;
  final bool met;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: met ? OceanicColors.greenBg : Colors.white,
        borderRadius: BorderRadius.circular(99),
        border: Border.all(
          color: met ? OceanicColors.greenBorder : OceanicColors.blueBorder,
        ),
      ),
      child: Text(
        '${met ? "✓" : "○"} $label',
        style: TextStyle(
          fontSize: 10.5,
          fontWeight: FontWeight.w600,
          color: met ? OceanicColors.greenDark : OceanicColors.navy,
        ),
      ),
    );
  }
}
