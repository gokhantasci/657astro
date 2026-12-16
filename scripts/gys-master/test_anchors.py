import unittest
from anchors import catalog,classify,norm

class Anchors(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.laws=catalog()

    def test_law(self):
        for text in ['657 sayılı Kanuna göre','Devlet Memurları Kanunu’nun']:
            self.assertEqual(classify(norm(text),self.laws),('law','657'))

    def test_hold(self):
        for text in ['657 kişi','657 sayılı karar','657 sayılı Kanun ve 5237 sayılı Kanun',
                     'Büyükşehir Belediye Kanunu','99999 sayılı Kanun','Dik üçgen ve karasal iklim']:
            self.assertEqual(classify(norm(text),self.laws)[1],'HOLD',text)

    def test_subject(self):
        self.assertEqual(classify(norm('Dik üçgen'),self.laws),('subject','Matematik'))

if __name__=='__main__':unittest.main()
