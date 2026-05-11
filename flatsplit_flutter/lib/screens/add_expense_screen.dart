import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import 'dart:io';
import '../providers/app_provider.dart';

class AddExpenseScreen extends StatefulWidget {
  const AddExpenseScreen({Key? key}) : super(key: key);

  @override
  State<AddExpenseScreen> createState() => _AddExpenseScreenState();
}

class _AddExpenseScreenState extends State<AddExpenseScreen> {
  final _formKey = GlobalKey<FormState>();
  final _amountController = TextEditingController();
  final _descriptionController = TextEditingController();

  String _selectedCategory = 'Food';
  String _selectedPayMode = 'Cash';
  String _selectedSplitMode = 'equal';
  int _paidBy = 0;
  File? _receiptImage;
  List<double> _customSplits = [];

  final List<String> _categories = [
    'Food', 'Transport', 'Entertainment', 'Utilities', 'Rent', 'Groceries', 'Other'
  ];

  final List<String> _payModes = ['Cash', 'Card', 'UPI', 'Other'];

  @override
  Widget build(BuildContext context) {
    return Consumer<AppProvider>(
      builder: (context, appProvider, _) {
        return Scaffold(
          appBar: AppBar(
            title: const Text('Add Expense'),
          ),
          body: Form(
            key: _formKey,
            child: ListView(
              padding: const EdgeInsets.all(16.0),
              children: [
                // Amount
                TextFormField(
                  controller: _amountController,
                  decoration: const InputDecoration(
                    labelText: 'Amount (₹)',
                    hintText: '0.00',
                  ),
                  keyboardType: TextInputType.number,
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter amount';
                    }
                    if (double.tryParse(value) == null) {
                      return 'Please enter valid amount';
                    }
                    return null;
                  },
                ),

                const SizedBox(height: 16),

                // Description
                TextFormField(
                  controller: _descriptionController,
                  decoration: const InputDecoration(
                    labelText: 'Description',
                    hintText: 'What was this expense for?',
                  ),
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter description';
                    }
                    return null;
                  },
                ),

                const SizedBox(height: 16),

                // Category
                DropdownButtonFormField<String>(
                  value: _selectedCategory,
                  decoration: const InputDecoration(
                    labelText: 'Category',
                  ),
                  items: _categories.map((category) {
                    return DropdownMenuItem(
                      value: category,
                      child: Text(category),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() {
                      _selectedCategory = value!;
                    });
                  },
                ),

                const SizedBox(height: 16),

                // Pay Mode
                DropdownButtonFormField<String>(
                  value: _selectedPayMode,
                  decoration: const InputDecoration(
                    labelText: 'Payment Method',
                  ),
                  items: _payModes.map((mode) {
                    return DropdownMenuItem(
                      value: mode,
                      child: Text(mode),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() {
                      _selectedPayMode = value!;
                    });
                  },
                ),

                const SizedBox(height: 16),

                // Paid By
                DropdownButtonFormField<int>(
                  value: _paidBy,
                  decoration: const InputDecoration(
                    labelText: 'Paid By',
                  ),
                  items: List.generate(appProvider.members.length, (index) {
                    return DropdownMenuItem(
                      value: index,
                      child: Text(appProvider.members[index]),
                    );
                  }),
                  onChanged: (value) {
                    setState(() {
                      _paidBy = value!;
                    });
                  },
                ),

                const SizedBox(height: 16),

                // Split Mode
                DropdownButtonFormField<String>(
                  value: _selectedSplitMode,
                  decoration: const InputDecoration(
                    labelText: 'Split Mode',
                  ),
                  items: const [
                    DropdownMenuItem(value: 'equal', child: Text('Split Equally')),
                    DropdownMenuItem(value: 'custom', child: Text('Custom Split')),
                  ],
                  onChanged: (value) {
                    setState(() {
                      _selectedSplitMode = value!;
                      if (value == 'equal') {
                        _customSplits = [];
                      } else {
                        _customSplits = List.filled(appProvider.members.length, 0.0);
                      }
                    });
                  },
                ),

                // Custom Split Inputs
                if (_selectedSplitMode == 'custom') ...[
                  const SizedBox(height: 16),
                  const Text('Custom Split Amounts:'),
                  const SizedBox(height: 8),
                  ...List.generate(appProvider.members.length, (index) {
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8.0),
                      child: Row(
                        children: [
                          Expanded(
                            child: Text(appProvider.members[index]),
                          ),
                          const SizedBox(width: 16),
                          SizedBox(
                            width: 100,
                            child: TextFormField(
                              initialValue: _customSplits[index].toString(),
                              decoration: const InputDecoration(
                                hintText: '0.00',
                                contentPadding: EdgeInsets.symmetric(horizontal: 8, vertical: 0),
                              ),
                              keyboardType: TextInputType.number,
                              onChanged: (value) {
                                _customSplits[index] = double.tryParse(value) ?? 0.0;
                              },
                            ),
                          ),
                        ],
                      ),
                    );
                  }),
                ],

                const SizedBox(height: 16),

                // Receipt Image
                const Text('Receipt (Optional)'),
                const SizedBox(height: 8),
                Row(
                  children: [
                    ElevatedButton.icon(
                      onPressed: _pickImage,
                      icon: const Icon(Icons.camera_alt),
                      label: const Text('Camera'),
                    ),
                    const SizedBox(width: 16),
                    ElevatedButton.icon(
                      onPressed: _pickImageFromGallery,
                      icon: const Icon(Icons.photo_library),
                      label: const Text('Gallery'),
                    ),
                  ],
                ),

                if (_receiptImage != null) ...[
                  const SizedBox(height: 16),
                  Container(
                    height: 200,
                    decoration: BoxDecoration(
                      border: Border.all(color: Colors.grey),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Image.file(
                      _receiptImage!,
                      fit: BoxFit.cover,
                    ),
                  ),
                ],

                const SizedBox(height: 32),

                // Submit Button
                ElevatedButton(
                  onPressed: _submitExpense,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF74c45a),
                    foregroundColor: Colors.white,
                    minimumSize: const Size(double.infinity, 50),
                  ),
                  child: const Text('Add Expense'),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Future<void> _pickImage() async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.camera);
    if (pickedFile != null) {
      setState(() {
        _receiptImage = File(pickedFile.path);
      });
    }
  }

  Future<void> _pickImageFromGallery() async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.gallery);
    if (pickedFile != null) {
      setState(() {
        _receiptImage = File(pickedFile.path);
      });
    }
  }

  void _submitExpense() async {
    if (!_formKey.currentState!.validate()) return;

    final amount = double.parse(_amountController.text);
    final description = _descriptionController.text;

    // Validate custom splits
    if (_selectedSplitMode == 'custom') {
      final totalSplit = _customSplits.fold(0.0, (sum, split) => sum + split);
      if ((totalSplit - amount).abs() > 0.01) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Custom splits must add up to the total amount')),
        );
        return;
      }
    }

    final expense = {
      'amount': amount,
      'description': description,
      'category': _selectedCategory,
      'payMode': _selectedPayMode,
      'paidBy': _paidBy,
      'splitMode': _selectedSplitMode,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
      'addedBy': Provider.of<AppProvider>(context, listen: false).currentUser,
      if (_selectedSplitMode == 'custom') 'splits': _customSplits,
      if (_receiptImage != null) 'hasReceipt': true,
    };

    try {
      await Provider.of<AppProvider>(context, listen: false).addExpense(expense);
      Navigator.pop(context);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Expense added successfully')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error adding expense: $e')),
      );
    }
  }

  @override
  void dispose() {
    _amountController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }
}
