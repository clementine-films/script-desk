# A made-up play as a PDF where, side by side, the right-hand speech runs on after the left one ends: samples/duet.pdf
from reportlab.pdfgen import canvas
c=canvas.Canvas('samples/duet.pdf',pagesize=(612,792)); y=[720]
def ln(*seg,gap=0):
    y[0]-=14*(1+gap); c.setFont('Courier',11.7); [c.drawString(x,y[0],t) for x,t in seg]
def say(n,*L):
    ln((288,n),gap=1); [ln((108,t)) for t in L]
ln((270,'ACT ONE')); ln((270,'SCENE 1'),gap=1); ln((330,'IDA and BASIL fold a sheet.'),gap=1)
for i in range(3): say('IDA','Take the other corner and hold it level with mine, please.'); say('BASIL','I have it. I had it before you asked.')
ln((151,'IDA'),(415,'BASIL'),gap=1); ln((108,'You dropped it.'),(351,'(to the sheet)')); ln((333,'She always says that.'))
say('IDA','Again.')
ln((151,'BASIL'),(415,'IDA'),gap=1); ln((108,'Wait, let me turn it round'),(333,'Not that way.')); ln((108,'the long way first.'))
say('BASIL','There.'); c.save()
